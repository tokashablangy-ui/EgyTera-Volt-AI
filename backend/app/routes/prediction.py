from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from pathlib import Path
import pandas as pd
import numpy as np
import joblib


router = APIRouter(
    prefix="/api/prediction",
    tags=["Prediction"]
)


# ==========================================
# Paths
# ==========================================

BASE_DIR = Path(__file__).resolve().parents[2]

DATA_PATH = BASE_DIR / "data" / "pjme_eda_processed.csv"
MODEL_PATH = BASE_DIR / "models" / "pjme_xgboost_model.joblib"


# ==========================================
# Load Model
# ==========================================

if not MODEL_PATH.exists():
    raise RuntimeError(
        f"Prediction model not found: {MODEL_PATH}"
    )

model_package = joblib.load(MODEL_PATH)

model = model_package["model"]
features = model_package["features"]

MODEL_NAME = model_package.get(
    "model_name",
    "XGBoost Electricity Load Forecast"
)

MODEL_METRICS = model_package.get(
    "metrics",
    {}
)


# ==========================================
# Load Historical Data
# ==========================================

historical_df = pd.read_csv(DATA_PATH)

historical_df["Datetime"] = pd.to_datetime(
    historical_df["Datetime"]
)

historical_df = (
    historical_df
    .sort_values("Datetime")
    .drop_duplicates(subset=["Datetime"])
    .reset_index(drop=True)
)


# ==========================================
# Request Model
# ==========================================

class PredictionRequest(BaseModel):
    datetime: str


# ==========================================
# Helper Function
# ==========================================

def build_features_for_datetime(
    target_datetime: pd.Timestamp
):

    history = historical_df[
        historical_df["Datetime"] < target_datetime
    ].copy()

    if len(history) < 168:
        raise HTTPException(
            status_code=400,
            detail=(
                "At least 168 hours of historical "
                "data are required before the "
                "requested datetime."
            )
        )

    history_values = (
        history["PJME_MW"]
        .astype(float)
        .tolist()
    )

    lag_1 = history_values[-1]
    lag_24 = history_values[-24]
    lag_168 = history_values[-168]

    rolling_mean_24 = np.mean(
        history_values[-24:]
    )

    rolling_mean_168 = np.mean(
        history_values[-168:]
    )

    rolling_std_24 = np.std(
        history_values[-24:],
        ddof=1
    )

    year = target_datetime.year
    month = target_datetime.month
    day = target_datetime.day
    hour = target_datetime.hour

    quarter = target_datetime.quarter

    week_of_year = int(
        target_datetime.isocalendar().week
    )

    day_of_week_num = (
        target_datetime.dayofweek
    )

    hour_sin = np.sin(
        2 * np.pi * hour / 24
    )

    hour_cos = np.cos(
        2 * np.pi * hour / 24
    )

    month_sin = np.sin(
        2 * np.pi * month / 12
    )

    month_cos = np.cos(
        2 * np.pi * month / 12
    )

    dow_sin = np.sin(
        2 * np.pi * day_of_week_num / 7
    )

    dow_cos = np.cos(
        2 * np.pi * day_of_week_num / 7
    )

    feature_values = {
        "Year": year,
        "Month": month,
        "Day": day,
        "Hour": hour,
        "Quarter": quarter,
        "WeekOfYear": week_of_year,

        "lag_1": lag_1,
        "lag_24": lag_24,
        "lag_168": lag_168,

        "rolling_mean_24":
            rolling_mean_24,

        "rolling_mean_168":
            rolling_mean_168,

        "rolling_std_24":
            rolling_std_24,

        "hour_sin": hour_sin,
        "hour_cos": hour_cos,

        "month_sin": month_sin,
        "month_cos": month_cos,

        "dow_sin": dow_sin,
        "dow_cos": dow_cos
    }

    X = pd.DataFrame(
        [
            [
                feature_values[name]
                for name in features
            ]
        ],
        columns=features
    )

    return X


# ==========================================
# Health / Model Info
# ==========================================

@router.get("/model-info")
def get_model_info():

    return {
        "model_name": MODEL_NAME,
        "features": features,
        "training_metrics": MODEL_METRICS,
        "recursive_7_day_metrics": {
            "mae": 2721.24,
            "rmse": 3371.89,
            "mape": 7.75,
            "r2": 0.7481
        }
    }


# ==========================================
# Single Point Prediction
# ==========================================

@router.post("/predict")
def predict_load(
    request: PredictionRequest
):

    try:
        target_datetime = pd.to_datetime(
            request.datetime
        )

    except Exception:
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid datetime format. "
                "Example: 2018-08-01 18:00:00"
            )
        )

    first_date = (
        historical_df["Datetime"].min()
    )

    last_date = (
        historical_df["Datetime"].max()
    )

    if target_datetime <= first_date:
        raise HTTPException(
            status_code=400,
            detail=(
                "Requested datetime is too early "
                "for prediction."
            )
        )

    # Important:
    # This endpoint currently predicts a point
    # using historical values available before it.
    #
    # True future dates beyond the dataset
    # will be handled by /forecast.

    if target_datetime > last_date:
        raise HTTPException(
            status_code=400,
            detail=(
                "For future dates beyond the "
                "historical dataset, use the "
                "/api/prediction/forecast endpoint."
            )
        )

    X = build_features_for_datetime(
        target_datetime
    )

    predicted_load = float(
        model.predict(X)[0]
    )

    actual_row = historical_df[
        historical_df["Datetime"]
        == target_datetime
    ]

    actual_load = None

    if not actual_row.empty:
        actual_load = float(
            actual_row.iloc[0]["PJME_MW"]
        )

    error_mw = None
    error_percent = None

    if actual_load is not None:

        error_mw = (
            predicted_load
            - actual_load
        )

        if actual_load != 0:
            error_percent = (
                abs(error_mw)
                / actual_load
                * 100
            )

    return {
        "datetime":
            target_datetime.isoformat(),

        "predicted_load_mw":
            round(
                predicted_load,
                2
            ),

        "actual_load_mw":
            (
                round(actual_load, 2)
                if actual_load is not None
                else None
            ),

        "absolute_error_mw":
            (
                round(abs(error_mw), 2)
                if error_mw is not None
                else None
            ),

        "absolute_error_percent":
            (
                round(error_percent, 2)
                if error_percent is not None
                else None
            ),

        "model":
            MODEL_NAME
    }