
from pathlib import Path
import pandas as pd


# Project-defined inflation risk thresholds
LOW_THRESHOLD = 2.0
HIGH_THRESHOLD = 4.0

# Project paths
PROJECT_ROOT = Path(__file__).resolve().parent.parent
INPUT_FILE = PROJECT_ROOT / "reports" / "future_forecast.csv"
OUTPUT_FILE = PROJECT_ROOT / "reports" / "inflation_risk_report.csv"


def classify_risk(inflation):
    """Classify inflation forecasts into Low, Medium, or High risk."""

    if inflation < LOW_THRESHOLD:
        return "Low"
    elif inflation <= HIGH_THRESHOLD:
        return "Medium"
    else:
        return "High"


def generate_alert(risk, inflation, horizon):
    """Generate an alert based on the inflation risk level."""

    if risk == "High":
        return (
            f"HIGH RISK ALERT: {horizon}-month forecast is "
            f"{inflation:.2f}%. Inflation is above 4%."
        )

    elif risk == "Medium":
        return (
            f"MEDIUM RISK ALERT: {horizon}-month forecast is "
            f"{inflation:.2f}%. Monitor inflation trends."
        )

    return (
        f"LOW RISK: {horizon}-month forecast is "
        f"{inflation:.2f}%. Inflation is below 2%."
    )


def main():
    if not INPUT_FILE.exists():
        raise FileNotFoundError(
            f"Forecast file not found: {INPUT_FILE}"
        )

    df = pd.read_csv(INPUT_FILE)

    required_columns = [
        "forecast_made",
        "target_month",
        "horizon",
        "model",
        "forecast_inflation_yoy"
    ]

    missing_columns = [
        col for col in required_columns if col not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required columns: {missing_columns}"
        )

    df["forecast_inflation_yoy"] = pd.to_numeric(
        df["forecast_inflation_yoy"], errors="raise"
    )

    df["risk_level"] = df["forecast_inflation_yoy"].apply(
        classify_risk
    )

    df["risk_alert"] = df.apply(
        lambda row: generate_alert(
            row["risk_level"],
            row["forecast_inflation_yoy"],
            row["horizon"]
        ),
        axis=1
    )

    df.to_csv(OUTPUT_FILE, index=False)

    print("\nINFLATION RISK DETECTION REPORT")
    print("=" * 45)

    for _, row in df.iterrows():
        print(
            f"\nHorizon: {row['horizon']} months"
            f"\nForecast: {row['forecast_inflation_yoy']:.2f}%"
            f"\nRisk: {row['risk_level']}"
            f"\nAlert: {row['risk_alert']}"
        )

    print("\nRisk summary:")
    print(df["risk_level"].value_counts())

    print(f"\nReport saved successfully: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
