import pandas as pd
import numpy as np
import joblib
from pathlib import Path

from xgboost import XGBRegressor
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)


BASE_DIR = Path(__file__).resolve().parents[1]

DATA_PATH = BASE_DIR / "data" / "pjme_eda_processed.csv"
MODEL_DIR = BASE_DIR / "models"
MODEL_PATH = MODEL_DIR / "pjme_xgboost_model.joblib"


print("Loading data...")

df = pd.read_csv(DATA_PATH)

df["Datetime"] = pd.to_datetime(df["Datetime"])

df = (
    df.sort_values("Datetime")
    .reset_index(drop=True)
)


# =========================
# Feature Engineering
# =========================

print("Creating XGBoost features...")


# Previous electricity-load values
df["lag_1"] = df["PJME_MW"].shift(1)
df["lag_24"] = df["PJME_MW"].shift(24)
df["lag_168"] = df["PJME_MW"].shift(168)


# Rolling statistics
# shift(1) prevents using current target value
df["rolling_mean_24"] = (
    df["PJME_MW"]
    .shift(1)
    .rolling(24)
    .mean()
)

df["rolling_mean_168"] = (
    df["PJME_MW"]
    .shift(1)
    .rolling(168)
    .mean()
)

df["rolling_std_24"] = (
    df["PJME_MW"]
    .shift(1)
    .rolling(24)
    .std()
)


# =========================
# Cyclical Time Features
# =========================

df["hour_sin"] = np.sin(
    2 * np.pi * df["Hour"] / 24
)

df["hour_cos"] = np.cos(
    2 * np.pi * df["Hour"] / 24
)


df["month_sin"] = np.sin(
    2 * np.pi * df["Month"] / 12
)

df["month_cos"] = np.cos(
    2 * np.pi * df["Month"] / 12
)


df["day_of_week_num"] = (
    df["Datetime"].dt.dayofweek
)

df["dow_sin"] = np.sin(
    2 * np.pi * df["day_of_week_num"] / 7
)

df["dow_cos"] = np.cos(
    2 * np.pi * df["day_of_week_num"] / 7
)


features = [
    "Year",
    "Month",
    "Day",
    "Hour",
    "Quarter",
    "WeekOfYear",

    "lag_1",
    "lag_24",
    "lag_168",

    "rolling_mean_24",
    "rolling_mean_168",
    "rolling_std_24",

    "hour_sin",
    "hour_cos",
    "month_sin",
    "month_cos",
    "dow_sin",
    "dow_cos"
]

target = "PJME_MW"


df = (
    df.dropna(
        subset=features + [target]
    )
    .reset_index(drop=True)
)


print(
    f"Rows after feature engineering: {len(df)}"
)


X = df[features]
y = df[target]


# =========================
# Time-Based Split
# =========================

split_index = int(
    len(df) * 0.8
)


X_train = X.iloc[:split_index]
X_test = X.iloc[split_index:]

y_train = y.iloc[:split_index]
y_test = y.iloc[split_index:]


print(
    f"Training rows: {len(X_train)}"
)

print(
    f"Testing rows: {len(X_test)}"
)


# =========================
# XGBoost Model
# =========================

model = XGBRegressor(
    n_estimators=800,
    learning_rate=0.03,

    max_depth=8,

    min_child_weight=3,

    subsample=0.85,
    colsample_bytree=0.85,

    objective="reg:squarederror",

    random_state=42,

    n_jobs=-1
)


print()
print("Training XGBoost model...")


model.fit(
    X_train,
    y_train
)


# =========================
# Evaluation
# =========================

predictions = model.predict(
    X_test
)


mae = mean_absolute_error(
    y_test,
    predictions
)


rmse = (
    mean_squared_error(
        y_test,
        predictions
    )
    ** 0.5
)


r2 = r2_score(
    y_test,
    predictions
)


non_zero_mask = y_test.values != 0

mape = (
    np.mean(
        np.abs(
            (
                y_test.values[non_zero_mask]
                - predictions[non_zero_mask]
            )
            / y_test.values[non_zero_mask]
        )
    )
    * 100
)


print()
print("XGBoost Model Evaluation")
print("------------------------")

print(
    f"MAE: {mae:.2f}"
)

print(
    f"RMSE: {rmse:.2f}"
)

print(
    f"MAPE: {mape:.2f}%"
)

print(
    f"R2 Score: {r2:.4f}"
)


# =========================
# Save Model
# =========================

MODEL_DIR.mkdir(
    exist_ok=True
)


joblib.dump(
    {
        "model": model,

        "features": features,

        "model_name":
            "XGBoost Electricity Load Forecast",

        "metrics": {
            "mae": float(mae),
            "rmse": float(rmse),
            "mape": float(mape),
            "r2": float(r2)
        }
    },

    MODEL_PATH
)


print()

print(
    f"XGBoost model saved to: {MODEL_PATH}"
)