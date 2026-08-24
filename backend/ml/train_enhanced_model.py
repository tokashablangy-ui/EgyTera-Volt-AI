import pandas as pd
import numpy as np
import joblib
from pathlib import Path

from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


BASE_DIR = Path(__file__).resolve().parents[1]

DATA_PATH = BASE_DIR / "data" / "pjme_eda_processed.csv"
MODEL_DIR = BASE_DIR / "models"
MODEL_PATH = MODEL_DIR / "pjme_enhanced_model.joblib"


print("Loading data...")

df = pd.read_csv(DATA_PATH)

df["Datetime"] = pd.to_datetime(df["Datetime"])

df = df.sort_values("Datetime").reset_index(drop=True)


# =========================
# Feature Engineering
# =========================

print("Creating features...")

# Lag features
df["lag_1"] = df["PJME_MW"].shift(1)
df["lag_24"] = df["PJME_MW"].shift(24)
df["lag_168"] = df["PJME_MW"].shift(168)

# Rolling features
# shift(1) 
df["rolling_mean_24"] = (
    df["PJME_MW"]
    .shift(1)
    .rolling(window=24)
    .mean()
)

df["rolling_mean_168"] = (
    df["PJME_MW"]
    .shift(1)
    .rolling(window=168)
    .mean()
)

df["rolling_std_24"] = (
    df["PJME_MW"]
    .shift(1)
    .rolling(window=24)
    .std()
)

# Cyclical Hour
df["hour_sin"] = np.sin(2 * np.pi * df["Hour"] / 24)
df["hour_cos"] = np.cos(2 * np.pi * df["Hour"] / 24)

# Cyclical Month
df["month_sin"] = np.sin(2 * np.pi * df["Month"] / 12)
df["month_cos"] = np.cos(2 * np.pi * df["Month"] / 12)

# Day of week number from datetime
df["day_of_week_num"] = df["Datetime"].dt.dayofweek

# Cyclical Day of Week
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


# Remove rows created as NaN because of lag/rolling
df = df.dropna(subset=features + [target]).reset_index(drop=True)


print(f"Rows after feature engineering: {len(df)}")


X = df[features]
y = df[target]


# =========================
# Time-based Split
# =========================

split_index = int(len(df) * 0.8)

X_train = X.iloc[:split_index]
X_test = X.iloc[split_index:]

y_train = y.iloc[:split_index]
y_test = y.iloc[split_index:]


print(f"Training rows: {len(X_train)}")
print(f"Testing rows: {len(X_test)}")


# =========================
# Model
# =========================

model = RandomForestRegressor(
    n_estimators=150,
    max_depth=20,
    min_samples_split=5,
    random_state=42,
    n_jobs=-1
)


print()
print("Training enhanced model...")


model.fit(X_train, y_train)


# =========================
# Evaluation
# =========================

predictions = model.predict(X_test)


mae = mean_absolute_error(
    y_test,
    predictions
)

rmse = mean_squared_error(
    y_test,
    predictions
) ** 0.5

r2 = r2_score(
    y_test,
    predictions
)

mape = (
    np.mean(
        np.abs(
            (y_test.values - predictions)
            / y_test.values
        )
    )
    * 100
)


print()
print("Enhanced Model Evaluation")
print("-------------------------")

print(f"MAE: {mae:.2f}")
print(f"RMSE: {rmse:.2f}")
print(f"MAPE: {mape:.2f}%")
print(f"R2 Score: {r2:.4f}")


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
        "model_name": "Enhanced Random Forest",
        "metrics": {
            "mae": mae,
            "rmse": rmse,
            "mape": mape,
            "r2": r2
        }
    },
    MODEL_PATH
)


print()
print(
    f"Enhanced model saved to: {MODEL_PATH}"
)