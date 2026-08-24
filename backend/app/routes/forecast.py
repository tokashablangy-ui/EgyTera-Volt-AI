from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from pathlib import Path

import pandas as pd
import numpy as np
import joblib


router = APIRouter(
    prefix="/api/forecast",
    tags=["Forecast"]
)


# =========================================================
# Paths
# =========================================================

BASE_DIR = Path(__file__).resolve().parents[2]

DATA_PATH = BASE_DIR / "data" / "pjme_eda_processed.csv"

MODEL_PATH = (
    BASE_DIR
    / "models"
    / "pjme_xgboost_model.joblib"
)


# =========================================================
# Load XGBoost Model
# =========================================================

if not MODEL_PATH.exists():
    raise RuntimeError(
        f"Forecast model not found: {MODEL_PATH}"
    )


model_package = joblib.load(MODEL_PATH)

model = model_package["model"]
features = model_package["features"]

MODEL_NAME = model_package.get(
    "model_name",
    "XGBoost Electricity Load Forecast"
)


# =========================================================
# Load Historical Data
# =========================================================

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


if len(historical_df) < 168:
    raise RuntimeError(
        "Historical dataset must contain "
        "at least 168 hourly records."
    )


# =========================================================
# Request Model
# =========================================================

class ForecastRequest(BaseModel):

    hours: int = Field(
        default=168,
        ge=1,
        le=8760,
        description=(
            "Number of future hours to forecast. "
            "168 = 7 days."
        )
    )

    include_hourly: bool = Field(
        default=True,
        description=(
            "Return individual hourly predictions."
        )
    )


# =========================================================
# Season Helper
# =========================================================

def get_season(month: int):

    if month in [12, 1, 2]:
        return "Winter"

    if month in [3, 4, 5]:
        return "Spring"

    if month in [6, 7, 8]:
        return "Summer"

    return "Autumn"


# =========================================================
# Recursive Forecast Function
# =========================================================

def run_recursive_forecast(
    forecast_hours: int
):

    history_values = (
        historical_df["PJME_MW"]
        .astype(float)
        .tolist()
    )

    last_datetime = (
        historical_df["Datetime"]
        .max()
    )

    predictions = []


    for step in range(
        1,
        forecast_hours + 1
    ):

        target_datetime = (
            last_datetime
            + pd.Timedelta(hours=step)
        )


        # =============================================
        # Lag Features
        # =============================================

        lag_1 = history_values[-1]

        lag_24 = history_values[-24]

        lag_168 = history_values[-168]


        # =============================================
        # Rolling Features
        # =============================================

        rolling_mean_24 = float(
            np.mean(
                history_values[-24:]
            )
        )

        rolling_mean_168 = float(
            np.mean(
                history_values[-168:]
            )
        )

        rolling_std_24 = float(
            np.std(
                history_values[-24:],
                ddof=1
            )
        )


        # =============================================
        # Calendar Features
        # =============================================

        year = target_datetime.year
        month = target_datetime.month
        day = target_datetime.day
        hour = target_datetime.hour

        quarter = target_datetime.quarter

        week_of_year = int(
            target_datetime
            .isocalendar()
            .week
        )

        day_of_week_num = (
            target_datetime.dayofweek
        )


        # =============================================
        # Cyclical Features
        # =============================================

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
            2
            * np.pi
            * day_of_week_num
            / 7
        )

        dow_cos = np.cos(
            2
            * np.pi
            * day_of_week_num
            / 7
        )


        feature_values = {

            "Year": year,
            "Month": month,
            "Day": day,
            "Hour": hour,

            "Quarter": quarter,

            "WeekOfYear":
                week_of_year,

            "lag_1":
                lag_1,

            "lag_24":
                lag_24,

            "lag_168":
                lag_168,

            "rolling_mean_24":
                rolling_mean_24,

            "rolling_mean_168":
                rolling_mean_168,

            "rolling_std_24":
                rolling_std_24,

            "hour_sin":
                hour_sin,

            "hour_cos":
                hour_cos,

            "month_sin":
                month_sin,

            "month_cos":
                month_cos,

            "dow_sin":
                dow_sin,

            "dow_cos":
                dow_cos
        }


        # =============================================
        # Model Input
        # =============================================

        try:

            X_future = pd.DataFrame(
                [
                    [
                        feature_values[name]
                        for name in features
                    ]
                ],
                columns=features
            )

        except KeyError as exc:

            raise HTTPException(
                status_code=500,
                detail=(
                    "Feature mismatch between "
                    "saved model and forecast "
                    f"engine: {exc}"
                )
            )


        # =============================================
        # Prediction
        # =============================================

        predicted_load = float(
            model.predict(
                X_future
            )[0]
        )


        # Avoid impossible negative load
        predicted_load = max(
            predicted_load,
            0.0
        )


        predictions.append(
            {
                "datetime":
                    target_datetime,

                "predicted_load_mw":
                    predicted_load
            }
        )


        # CRITICAL:
        # Future prediction becomes part
        # of history for next recursive step.

        history_values.append(
            predicted_load
        )


    return pd.DataFrame(
        predictions
    )


# =========================================================
# Aggregation Helpers
# =========================================================

def build_daily_summary(
    forecast_df
):

    df = forecast_df.copy()

    df["date"] = (
        df["datetime"]
        .dt.date
    )


    result = (
        df.groupby("date")
        ["predicted_load_mw"]
        .agg(
            [
                "mean",
                "min",
                "max"
            ]
        )
        .reset_index()
    )


    result.columns = [
        "date",
        "average_load_mw",
        "minimum_load_mw",
        "maximum_load_mw"
    ]


    return [
        {
            "date":
                str(row["date"]),

            "average_load_mw":
                round(
                    float(
                        row[
                            "average_load_mw"
                        ]
                    ),
                    2
                ),

            "minimum_load_mw":
                round(
                    float(
                        row[
                            "minimum_load_mw"
                        ]
                    ),
                    2
                ),

            "maximum_load_mw":
                round(
                    float(
                        row[
                            "maximum_load_mw"
                        ]
                    ),
                    2
                )
        }

        for _, row
        in result.iterrows()
    ]


def build_weekly_summary(
    forecast_df
):

    df = forecast_df.copy()

    df = df.set_index(
        "datetime"
    )


    # W-FRI means each week runs:
    # Saturday -> Friday
    weekly = (
        df["predicted_load_mw"]
        .resample("W-FRI")
        .agg(
            [
                "mean",
                "min",
                "max"
            ]
        )
        .reset_index()
    )


    output = []


    for _, row in weekly.iterrows():

        week_end = row["datetime"]

        week_start = (
            week_end
            - pd.Timedelta(days=6)
        )


        output.append(
            {
                "week_start":
                    week_start
                    .date()
                    .isoformat(),

                "week_end":
                    week_end
                    .date()
                    .isoformat(),

                "average_load_mw":
                    round(
                        float(
                            row["mean"]
                        ),
                        2
                    ),

                "minimum_load_mw":
                    round(
                        float(
                            row["min"]
                        ),
                        2
                    ),

                "maximum_load_mw":
                    round(
                        float(
                            row["max"]
                        ),
                        2
                    )
            }
        )


    return output


def build_monthly_summary(
    forecast_df
):

    df = forecast_df.copy()

    df["year"] = (
        df["datetime"].dt.year
    )

    df["month"] = (
        df["datetime"].dt.month
    )

    df["month_name"] = (
        df["datetime"]
        .dt.month_name()
    )


    result = (
        df.groupby(
            [
                "year",
                "month",
                "month_name"
            ]
        )
        ["predicted_load_mw"]
        .agg(
            [
                "mean",
                "min",
                "max"
            ]
        )
        .reset_index()
    )


    return [
        {
            "year":
                int(row["year"]),

            "month":
                int(row["month"]),

            "month_name":
                row["month_name"],

            "average_load_mw":
                round(
                    float(row["mean"]),
                    2
                ),

            "minimum_load_mw":
                round(
                    float(row["min"]),
                    2
                ),

            "maximum_load_mw":
                round(
                    float(row["max"]),
                    2
                )
        }

        for _, row
        in result.iterrows()
    ]


def build_seasonal_summary(
    forecast_df
):

    df = forecast_df.copy()

    df["year"] = (
        df["datetime"].dt.year
    )

    df["season"] = (
        df["datetime"]
        .dt.month
        .apply(get_season)
    )


    result = (
        df.groupby(
            [
                "year",
                "season"
            ]
        )
        ["predicted_load_mw"]
        .agg(
            [
                "mean",
                "min",
                "max"
            ]
        )
        .reset_index()
    )


    season_order = {
        "Winter": 1,
        "Spring": 2,
        "Summer": 3,
        "Autumn": 4
    }


    result["season_order"] = (
        result["season"]
        .map(season_order)
    )


    result = result.sort_values(
        [
            "year",
            "season_order"
        ]
    )


    return [
        {
            "year":
                int(row["year"]),

            "season":
                row["season"],

            "average_load_mw":
                round(
                    float(row["mean"]),
                    2
                ),

            "minimum_load_mw":
                round(
                    float(row["min"]),
                    2
                ),

            "maximum_load_mw":
                round(
                    float(row["max"]),
                    2
                )
        }

        for _, row
        in result.iterrows()
    ]


def build_yearly_summary(
    forecast_df
):

    df = forecast_df.copy()

    df["year"] = (
        df["datetime"].dt.year
    )


    result = (
        df.groupby("year")
        ["predicted_load_mw"]
        .agg(
            [
                "mean",
                "min",
                "max"
            ]
        )
        .reset_index()
    )


    return [
        {
            "year":
                int(row["year"]),

            "average_load_mw":
                round(
                    float(row["mean"]),
                    2
                ),

            "minimum_load_mw":
                round(
                    float(row["min"]),
                    2
                ),

            "maximum_load_mw":
                round(
                    float(row["max"]),
                    2
                )
        }

        for _, row
        in result.iterrows()
    ]


# =========================================================
# Main Forecast Endpoint
# =========================================================

@router.post("/generate")
def generate_forecast(
    request: ForecastRequest
):

    forecast_df = (
        run_recursive_forecast(
            request.hours
        )
    )


    if forecast_df.empty:

        raise HTTPException(
            status_code=500,
            detail=(
                "Forecast engine returned "
                "no predictions."
            )
        )


    forecast_start = (
        forecast_df[
            "datetime"
        ].iloc[0]
    )

    forecast_end = (
        forecast_df[
            "datetime"
        ].iloc[-1]
    )


    predicted_values = (
        forecast_df[
            "predicted_load_mw"
        ]
    )


    peak_index = (
        predicted_values.idxmax()
    )

    minimum_index = (
        predicted_values.idxmin()
    )


    peak_row = (
        forecast_df.loc[
            peak_index
        ]
    )

    minimum_row = (
        forecast_df.loc[
            minimum_index
        ]
    )


    hourly_data = None


    if request.include_hourly:

        hourly_data = [
            {
                "datetime":
                    row["datetime"]
                    .isoformat(),

                "predicted_load_mw":
                    round(
                        float(
                            row[
                                "predicted_load_mw"
                            ]
                        ),
                        2
                    )
            }

            for _, row
            in forecast_df.iterrows()
        ]


    reliability_note = (
        "Validated recursive performance is "
        "based on a 168-hour (7-day) horizon. "
        "Uncertainty generally increases for "
        "longer recursive forecasts."
    )


    return {

        "status":
            "success",

        "model":
            MODEL_NAME,

        "forecast_type":
            "recursive",

        "forecast_hours":
            request.hours,

        "forecast_start":
            forecast_start.isoformat(),

        "forecast_end":
            forecast_end.isoformat(),

        "summary": {

            "average_load_mw":
                round(
                    float(
                        predicted_values.mean()
                    ),
                    2
                ),

            "minimum_load_mw":
                round(
                    float(
                        predicted_values.min()
                    ),
                    2
                ),

            "maximum_load_mw":
                round(
                    float(
                        predicted_values.max()
                    ),
                    2
                ),

            "peak_datetime":
                peak_row[
                    "datetime"
                ].isoformat(),

            "peak_load_mw":
                round(
                    float(
                        peak_row[
                            "predicted_load_mw"
                        ]
                    ),
                    2
                ),

            "minimum_datetime":
                minimum_row[
                    "datetime"
                ].isoformat(),

            "minimum_load_at_time_mw":
                round(
                    float(
                        minimum_row[
                            "predicted_load_mw"
                        ]
                    ),
                    2
                )
        },

        "aggregations": {

            "daily":
                build_daily_summary(
                    forecast_df
                ),

            "weekly":
                build_weekly_summary(
                    forecast_df
                ),

            "monthly":
                build_monthly_summary(
                    forecast_df
                ),

            "seasonal":
                build_seasonal_summary(
                    forecast_df
                ),

            "yearly":
                build_yearly_summary(
                    forecast_df
                )
        },

        "hourly":
            hourly_data,

        "model_validation": {

            "recursive_test_horizon_hours":
                168,

            "recursive_test_mape_percent":
                7.75,

            "recursive_test_r2":
                0.7481,

            "note":
                reliability_note
        }
    }


# =========================================================
# Simple Forecast Health Endpoint
# =========================================================

@router.get("/info")
def forecast_info():

    last_historical_datetime = (
        historical_df[
            "Datetime"
        ]
        .max()
    )


    return {

        "forecast_engine":
            "ready",

        "model":
            MODEL_NAME,

        "forecast_mode":
            "recursive",

        "last_historical_datetime":
            last_historical_datetime
            .isoformat(),

        "next_forecast_datetime":
            (
                last_historical_datetime
                + pd.Timedelta(hours=1)
            )
            .isoformat(),

        "supported_horizon_hours": {
            "minimum": 1,
            "maximum": 8760
        },

        "recommended_validated_horizon_hours":
            168
    }