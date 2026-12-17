
"""
Member 2 - Model Evaluation
Evaluates forecasting models using MAE, RMSE and MAPE.
Creates model evaluation CSV and Actual vs Predicted chart.
"""

from pathlib import Path

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from sklearn.metrics import mean_absolute_error, mean_squared_error


# Project folders
ROOT = Path(__file__).resolve().parent.parent
INPUT_FILE = ROOT / "reports" / "test_predictions.csv"
REPORT_DIR = ROOT / "reports"

OUTPUT_CSV = REPORT_DIR / "model_evaluation.csv"
OUTPUT_GRAPH = REPORT_DIR / "actual_vs_predicted.png"


def calculate_mape(actual, predicted):
    actual = np.asarray(actual, dtype=float)
    predicted = np.asarray(predicted, dtype=float)

    valid = np.abs(actual) > 0.5

    if not valid.any():
        return np.nan

    return np.mean(
        np.abs((actual[valid] - predicted[valid]) / actual[valid])
    ) * 100


def evaluate_models():
    # Check input file
    if not INPUT_FILE.exists():
        raise FileNotFoundError(
            f"Prediction file not found: {INPUT_FILE}"
        )

    REPORT_DIR.mkdir(parents=True, exist_ok=True)

    # Load predictions
    df = pd.read_csv(INPUT_FILE)

    required_columns = [
        "target_date",
        "horizon",
        "model",
        "actual",
        "predicted"
    ]

    missing = [
        col for col in required_columns
        if col not in df.columns
    ]

    if missing:
        raise ValueError(f"Missing columns: {missing}")

    # Clean and validate data
    df = df.dropna(subset=required_columns).copy()

    df["actual"] = pd.to_numeric(df["actual"], errors="coerce")
    df["predicted"] = pd.to_numeric(
        df["predicted"], errors="coerce"
    )

    df["horizon"] = pd.to_numeric(
        df["horizon"], errors="coerce"
    )

    df = df.dropna(
        subset=["actual", "predicted", "horizon"]
    )

    if df.empty:
        raise ValueError("No valid prediction data available.")

    # Calculate metrics for each model and horizon
    results = []

    for (horizon, model), group in df.groupby(
        ["horizon", "model"]
    ):
        actual = group["actual"].to_numpy()
        predicted = group["predicted"].to_numpy()

        mae = mean_absolute_error(actual, predicted)

        rmse = np.sqrt(
            mean_squared_error(actual, predicted)
        )

        mape = calculate_mape(actual, predicted)

        results.append({
            "horizon": int(horizon),
            "model": model,
            "samples": len(group),
            "MAE": mae,
            "RMSE": rmse,
            "MAPE": mape
        })

    evaluation = pd.DataFrame(results)

    evaluation = evaluation.sort_values(
        by=["horizon", "RMSE"]
    )

    evaluation.to_csv(OUTPUT_CSV, index=False)

    print("\nMODEL EVALUATION RESULTS")
    print(evaluation.to_string(index=False))

    # Select best model for each horizon using lowest RMSE
    best_models = (
        evaluation.sort_values("RMSE")
        .groupby("horizon")
        .first()
        .reset_index()
    )

    # Create Actual vs Predicted graph
    horizons = sorted(best_models["horizon"].unique())

    fig, axes = plt.subplots(
        len(horizons),
        1,
        figsize=(12, 4 * len(horizons)),
        squeeze=False
    )

    for index, row in best_models.iterrows():
        horizon = row["horizon"]
        model = row["model"]

        selected = df[
            (df["horizon"] == horizon)
            & (df["model"] == model)
        ].copy()

        selected["target_date"] = pd.to_datetime(
            selected["target_date"]
        )

        selected = selected.sort_values("target_date")

        ax = axes[index, 0]

        ax.plot(
            selected["target_date"],
            selected["actual"],
            label="Actual Inflation",
            marker="o"
        )

        ax.plot(
            selected["target_date"],
            selected["predicted"],
            label="Predicted Inflation",
            marker="x"
        )

        ax.set_title(
            f"Horizon {horizon} Month - Best Model: {model}"
        )

        ax.set_xlabel("Date")
        ax.set_ylabel("Inflation (%)")
        ax.legend()
        ax.grid(True)

    plt.tight_layout()
    plt.savefig(OUTPUT_GRAPH, dpi=300)
    plt.close()

    print("\nEvaluation completed successfully!")
    print(f"CSV saved: {OUTPUT_CSV}")
    print(f"Graph saved: {OUTPUT_GRAPH}")


if __name__ == "__main__":
    evaluate_models()
