
import pickle
import tempfile
import importlib.util

from pathlib import Path

import joblib
import pandas as pd


ROOT = Path(__file__).resolve().parents[1]

DATA_PATH = (
    ROOT
    / "Data Cleaning and Preproccesing"
    / "Final Cleaned ,filled and treated datasets"
    / "final_corrected_dataset.csv"
)

FEATURE_PATH = ROOT / "Feature Engineering" / "feature_engineering.py"
MODELS_DIR = ROOT / "models"

with open(MODELS_DIR / "best_model.pkl", "rb") as file:
    metadata = pickle.load(file)

FEATURE_COLUMNS = metadata["feature_cols"]

with open(MODELS_DIR / "best_final_h1.pkl", "rb") as file:
    h1_model = pickle.load(file)

h3_model = joblib.load(MODELS_DIR / "best_final_h3.pkl")


# Load the existing feature engineering functions.
spec = importlib.util.spec_from_file_location(
    "feature_engineering",
    FEATURE_PATH
)

feature_engineering = importlib.util.module_from_spec(spec)
spec.loader.exec_module(feature_engineering)


GROWTH_INPUTS = {
    "oil_yoy": "oil_price",
    "ppi_yoy": "ppi",
    "m2_yoy": "m2",
    "wages_yoy": "hourly_earnings",
    "indpro_yoy": "industrial_prod",
}

RATE_INPUTS = [
    "fed_funds",
    "unemployment",
    "treasury_10y",
]


def get_scenario_forecasts(scenario):
    """
    Generate hypothetical H1 and H3 forecasts.

    Growth inputs are converted into raw index levels using
    the same calendar month's previous-year level.
    """

    if not isinstance(scenario, dict):
        raise ValueError("Scenario input must be an object.")

    df = pd.read_csv(
        DATA_PATH,
        parse_dates=["date"]
    ).set_index("date").sort_index()

    if df.empty:
        raise ValueError("Historical dataset is empty.")

    latest_date = pd.Timestamp("2026-10-01")

    if latest_date not in df.index:
        raise ValueError("October 2026 baseline data is unavailable.")

    previous_year_date = latest_date - pd.DateOffset(years=1)

    if previous_year_date not in df.index:
        raise ValueError("Previous-year reference data is unavailable.")

    # Work only on an in-memory copy.
    scenario_df = df.copy(deep=True)

    # Apply growth-rate scenarios.
    for input_name, raw_column in GROWTH_INPUTS.items():

        if input_name not in scenario:
            continue

        value = float(scenario[input_name])

        if not -100 < value <= 500:
            raise ValueError(f"Invalid value for {input_name}.")

        previous_level = scenario_df.loc[
            previous_year_date, raw_column
        ]

        if pd.isna(previous_level):
            raise ValueError(
                f"Missing previous-year value for {raw_column}."
            )

        scenario_df.loc[latest_date, raw_column] = (
            previous_level * (1 + value / 100)
        )

    # Apply interest-rate and labour scenarios.
    for column in RATE_INPUTS:

        if column not in scenario:
            continue

        value = float(scenario[column])

        if not 0 <= value <= 100:
            raise ValueError(f"Invalid value for {column}.")

        scenario_df.loc[latest_date, column] = value

    # Build features using the existing team's implementation.
    with tempfile.TemporaryDirectory() as temp_dir:

        temp_csv = Path(temp_dir) / "scenario_dataset.csv"

        scenario_df.to_csv(
            temp_csv,
            index_label="date"
        )

        features, _, _ = feature_engineering.build_features(
            temp_csv
        )

    if latest_date not in features.index:
        raise ValueError("Scenario feature row could not be generated.")

    X = features.loc[[latest_date], FEATURE_COLUMNS]
    

    if X.isnull().any().any():
        raise ValueError("Scenario contains missing model features.")

    h1_prediction = float(h1_model.predict(X)[0])
    h3_prediction = float(h3_model.predict(X)[0])
   

    return {
        "feature_date": latest_date.strftime("%Y-%m-%d"),
        "scenario_type": "hypothetical",
        "modified_indicators": [
            key for key in scenario
            if key in GROWTH_INPUTS or key in RATE_INPUTS
        ],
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
