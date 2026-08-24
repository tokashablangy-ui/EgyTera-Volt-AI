import pandas as pd
import joblib
from pathlib import Path

from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


BASE_DIR = Path(__file__).resolve().parents[1]
DATA_PATH = BASE_DIR / "data" / "pjme_eda_processed.csv"
MODEL_DIR = BASE_DIR / "models"
MODEL_PATH = MODEL_DIR / "pjme_model.joblib"


df = pd.read_csv(DATA_PATH)

features = [
    "Year",
    "Month",
    "Day",
    "Hour",
    "Quarter",
    "WeekOfYear"
]

target = "PJME_MW"

df = df.dropna(subset=features + [target])

X = df[features]
y = df[target]

split_index = int(len(df) * 0.8)

X_train = X.iloc[:split_index]
X_test = X.iloc[split_index:]

y_train = y.iloc[:split_index]
y_test = y.iloc[split_index:]


model = RandomForestRegressor(
    n_estimators=100,
    random_state=42,
    n_jobs=-1
)

print("Training model...")

model.fit(X_train, y_train)

predictions = model.predict(X_test)

mae = mean_absolute_error(y_test, predictions)
rmse = mean_squared_error(y_test, predictions) ** 0.5
r2 = r2_score(y_test, predictions)

print()
print("Model evaluation")
print("----------------")
print(f"MAE: {mae:.2f}")
print(f"RMSE: {rmse:.2f}")
print(f"R2 Score: {r2:.4f}")

MODEL_DIR.mkdir(exist_ok=True)

joblib.dump(
    {
        "model": model,
        "features": features
    },
    MODEL_PATH
)

print()
print(f"Model saved to: {MODEL_PATH}")