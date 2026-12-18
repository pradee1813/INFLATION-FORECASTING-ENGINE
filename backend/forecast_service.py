import pickle
import joblib
import pandas as pd

from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]

MODELS_DIR = ROOT / "models"
FEATURES_PATH = ROOT / "Feature Engineering" / "model_features.csv"

# Load saved model metadata
with open(MODELS_DIR / "best_model.pkl", "rb") as file:
    metadata = pickle.load(file)

FEATURE_COLUMNS = metadata["feature_cols"]

# Load trained models
with open(MODELS_DIR / "best_final_h1.pkl", "rb") as file:
    h1_model = pickle.load(file)

h3_model = joblib.load(MODELS_DIR / "best_final_h3.pkl")


def get_baseline_forecasts():

    # Load existing engineered features
    df = pd.read_csv(
        FEATURES_PATH,
        parse_dates=["date"]
    ).set_index("date")

    if df.empty:
        raise ValueError("Feature dataset is empty.")

    latest_date = df.index.max()

    # Select the latest row with the exact training features
    X = df.loc[[latest_date], FEATURE_COLUMNS]

    if X.isnull().any().any():
        raise ValueError("Latest feature row contains missing values.")

    # Generate forecasts
    h1_prediction = float(h1_model.predict(X)[0])
    h3_prediction = float(h3_model.predict(X)[0])

    return {
        "feature_date": latest_date.strftime("%Y-%m-%d"),
        "forecasts": [
            {
                "horizon": 1,
                "model": "XGBoost",
                "inflation_forecast": round(h1_prediction, 6)
            },
            {
                "horizon": 3,
                "model": "Random Forest",
                "inflation_forecast": round(h3_prediction, 6)
            }
        ]
    }
