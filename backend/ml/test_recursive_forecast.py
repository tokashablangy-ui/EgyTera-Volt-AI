import pandas as pd
import numpy as np
import joblib
from pathlib import Path

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)


# ==========================================
# Paths
# ==========================================

BASE_DIR = Path(__file__).resolve().parents[1]

DATA_PATH = BASE_DIR / "data" / "pjme_eda_processed.csv"

MODEL_PATH = (
    BASE_DIR
    / "models"
    / "pjme_xgboost_model.joblib"
)


# ==========================================
# Load Model
# ==========================================

print("Loading XGBoost model...")

model_package = joblib.load(MODEL_PATH)

model = model_package["model"]
features = model_package["features"]

print("Model loaded successfully.")


# ==========================================
# Load Data
# ==========================================

print("Loading data...")

df = pd.read_csv(DATA_PATH)

df["Datetime"] = pd.to_datetime(df["Datetime"])

df = (
    df.sort_values("Datetime")
    .drop_duplicates(subset=["Datetime"])
    .reset_index(drop=True)
)

print(f"Total rows: {len(df)}")


# ==========================================
# Recursive Forecast Horizon
# ==========================================

# Last 7 days = 168 hours
FORECAST_HOURS = 168

if len(df) <= FORECAST_HOURS + 168:
    raise ValueError(
        "Not enough historical data for recursive test."
    )


train_history = df.iloc[:-FORECAST_HOURS].copy()

test_df = df.iloc[-FORECAST_HOURS:].copy()

print()
print("Recursive Forecast Test")
print("-----------------------")

print(
    f"Forecast start: "
    f"{test_df['Datetime'].iloc[0]}"
)

print(
    f"Forecast end: "
    f"{test_df['Datetime'].iloc[-1]}"
)

print(
    f"Forecast hours: {FORECAST_HOURS}"
)


# ==========================================
# Historical Load Values
# ==========================================

history_values = (
    train_history["PJME_MW"]
    .astype(float)
    .tolist()
)


predictions = []


# ==========================================
# Recursive Forecast
# ==========================================

print()
print("Running recursive forecast...")


for i in range(FORECAST_HOURS):

    timestamp = test_df.iloc[i]["Datetime"]

    # --------------------------------------
    # Lag Features
    # --------------------------------------

    lag_1 = history_values[-1]

    lag_24 = history_values[-24]

    lag_168 = history_values[-168]


    # --------------------------------------
    # Rolling Features
    # --------------------------------------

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


    # --------------------------------------
    # Calendar Features
    # --------------------------------------

    year = timestamp.year
    month = timestamp.month
    day = timestamp.day
    hour = timestamp.hour

    quarter = timestamp.quarter

    week_of_year = int(
        timestamp.isocalendar().week
    )

    day_of_week_num = timestamp.dayofweek


    # --------------------------------------
    # Cyclical Features
    # --------------------------------------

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


    # --------------------------------------
    # Model Input
    # --------------------------------------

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


    X_future = pd.DataFrame(
        [
            [
                feature_values[name]
                for name in features
            ]
        ],
        columns=features
    )


    # --------------------------------------
    # Prediction
    # --------------------------------------

    predicted_load = float(
        model.predict(X_future)[0]
    )


    predictions.append(
        predicted_load
    )


    # CRITICAL:
    # Add prediction, NOT real future value
    history_values.append(
        predicted_load
    )


# ==========================================
# Evaluation
# ==========================================

actual = (
    test_df["PJME_MW"]
    .astype(float)
    .values
)

predictions = np.array(
    predictions
)


mae = mean_absolute_error(
    actual,
    predictions
)


rmse = (
    mean_squared_error(
        actual,
        predictions
    )
    ** 0.5
)


r2 = r2_score(
    actual,
    predictions
)


non_zero_mask = actual != 0

mape = (
    np.mean(
        np.abs(
            (
                actual[non_zero_mask]
                - predictions[non_zero_mask]
            )
            / actual[non_zero_mask]
        )
    )
    * 100
)


# ==========================================
# Results
# ==========================================

print()
print("Recursive Forecast Evaluation")
print("-----------------------------")

print(f"MAE: {mae:.2f}")

print(f"RMSE: {rmse:.2f}")

print(f"MAPE: {mape:.2f}%")

print(f"R2 Score: {r2:.4f}")


# ==========================================
# Preview Predictions
# ==========================================

results = pd.DataFrame(
    {
        "Datetime":
            test_df["Datetime"].values,

        "Actual_MW":
            actual,

        "Predicted_MW":
            predictions
    }
)


print()
print("First 10 predictions:")
print(
    results.head(10).to_string(
        index=False
    )
)


# ==========================================
# Save Test Results
# ==========================================

OUTPUT_PATH = (
    BASE_DIR
    / "data"
    / "recursive_forecast_test.csv"
)

results.to_csv(
    OUTPUT_PATH,
    index=False
)


print()

print(
    f"Recursive test results saved to: "
    f"{OUTPUT_PATH}"
)