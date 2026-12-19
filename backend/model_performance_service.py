
import pandas as pd
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
REPORTS_DIR = ROOT / "reports"

EVALUATION_PATH = REPORTS_DIR / "model_evaluation.csv"
COMPARISON_PATH = REPORTS_DIR / "model_comparison.csv"


def get_model_performance():

    # Load actual model evaluation results.
    evaluation = pd.read_csv(EVALUATION_PATH)

    # Load model comparison results.
    comparison = pd.read_csv(COMPARISON_PATH)

    if evaluation.empty or comparison.empty:
        raise ValueError("Model evaluation reports are empty.")

    # Convert metric columns to numeric values.
    metric_columns = ["MAE", "RMSE", "MAPE"]

    for column in metric_columns:
        evaluation[column] = pd.to_numeric(
            evaluation[column],
            errors="coerce"
        )

    comparison_columns = [
        "MAE", "RMSE", "MAPE_%",
        "MAE_vs_naive_%"
    ]

    for column in comparison_columns:
        comparison[column] = pd.to_numeric(
            comparison[column],
            errors="coerce"
        )

    evaluation = evaluation.dropna(
        subset=["horizon", "model"] + metric_columns
    )

    comparison = comparison.dropna(
        subset=["horizon", "model"] + comparison_columns
    )

    if evaluation.empty or comparison.empty:
        raise ValueError("No valid model evaluation records found.")

    evaluation["horizon"] = evaluation["horizon"].astype(int)
    comparison["horizon"] = comparison["horizon"].astype(int)

    evaluation["model"] = evaluation["model"].str.lower()
    comparison["model"] = comparison["model"].str.lower()

    # Build horizon-wise model performance.
    horizon_results = []

    for horizon in sorted(evaluation["horizon"].unique()):

        horizon_data = evaluation[
            evaluation["horizon"] == horizon
        ].copy()

        # Lowest MAE is used to identify the best evaluated model.
        best_row = horizon_data.loc[
            horizon_data["MAE"].idxmin()
        ]

        models = []

        for _, row in horizon_data.iterrows():

            models.append({
                "model": row["model"],
                "samples": int(row["samples"]),
                "mae": round(float(row["MAE"]), 6),
                "rmse": round(float(row["RMSE"]), 6),
                "mape": round(float(row["MAPE"]), 4)
            })

        horizon_results.append({
            "horizon": int(horizon),
            "best_model": best_row["model"],
            "best_mae": round(float(best_row["MAE"]), 6),
            "best_rmse": round(float(best_row["RMSE"]), 6),
            "best_mape": round(float(best_row["MAPE"]), 4),
            "samples": int(best_row["samples"]),
            "models": models
        })

    # Build model comparison results.
    comparison_results = []

    for _, row in comparison.iterrows():

        comparison_results.append({
            "horizon": int(row["horizon"]),
            "model": row["model"],
            "mae": round(float(row["MAE"]), 6),
            "rmse": round(float(row["RMSE"]), 6),
            "mape": round(float(row["MAPE_%"]), 4),
            "mae_vs_naive_percent": round(
                float(row["MAE_vs_naive_%"]), 4
            ),
            "test_origins": int(row["test_origins"])
        })

    return {
        "status": "success",
        "title": "Model Performance Analysis",
        "evaluation_metric": (
            "MAE is used to identify the best evaluated model "
            "for each forecast horizon."
        ),
        "horizons": horizon_results,
        "model_comparison": comparison_results
    }
