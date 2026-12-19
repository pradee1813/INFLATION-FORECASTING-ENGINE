
import pandas as pd

from backend.forecast_service import (
    FEATURES_PATH,
    get_baseline_forecasts
)


# Indicators used to calculate inflation pressure.
PRESSURE_INDICATORS = [
    "inflation_yoy",
    "core_inflation_yoy",
    "oil_yoy",
    "ppi_yoy",
    "wages_yoy",
    "m2_yoy"
]

# Additional economic indicators shown as context.
CONTEXT_INDICATORS = [
    "unemployment",
    "fed_funds",
    "treasury_10y"
]


INDICATOR_LABELS = {
    "inflation_yoy": "Inflation YoY",
    "core_inflation_yoy": "Core Inflation",
    "oil_yoy": "Oil Price Growth",
    "ppi_yoy": "Producer Price Index",
    "wages_yoy": "Wage Growth",
    "m2_yoy": "Money Supply Growth",
    "unemployment": "Unemployment Rate",
    "fed_funds": "Federal Funds Rate",
    "treasury_10y": "10-Year Treasury Yield"
}


def get_risk_category(percentile):
    if percentile >= 75:
        return "High"
    elif percentile >= 50:
        return "Moderate"
    return "Low"


def get_indicator_status(percentile):
    if percentile >= 90:
        return "Very High"
    elif percentile >= 75:
        return "High"
    elif percentile >= 50:
        return "Moderate"
    return "Lower"


def get_risk_analysis():

    # Load historical engineered features.
    df = pd.read_csv(
        FEATURES_PATH,
        parse_dates=["date"]
    )

    if df.empty:
        raise ValueError("Feature dataset is empty.")

    required_columns = (
        PRESSURE_INDICATORS + CONTEXT_INDICATORS
    )

    missing_columns = [
        col for col in required_columns
        if col not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required features: {missing_columns}"
        )

    df = df.sort_values("date").reset_index(drop=True)

    # Convert indicator columns to numeric values.
    for col in required_columns:
        df[col] = pd.to_numeric(
            df[col],
            errors="coerce"
        )

    # Use rows with complete pressure indicator data.
    historical = df.dropna(
        subset=PRESSURE_INDICATORS
    ).copy()

    if historical.empty:
        raise ValueError(
            "No valid historical risk observations found."
        )

    latest = historical.iloc[-1]

    # Calculate historical percentile ranks.
    pressure_ranks = historical[
        PRESSURE_INDICATORS
    ].rank(pct=True) * 100

    # Equal-weighted composite pressure score.
    historical_scores = pressure_ranks.mean(axis=1)

    current_score = float(
        historical_scores.iloc[-1]
    )

    score_percentile = float(
        (historical_scores <= current_score).mean() * 100
    )

    # Historical distribution thresholds.
    thresholds = historical_scores.quantile(
        [0.25, 0.50, 0.75]
    )

    risk_level = get_risk_category(
        score_percentile
    )

    # Build pressure indicator details.
    pressure_details = []

    for feature in PRESSURE_INDICATORS:

        current_value = float(latest[feature])

        percentile = float(
            pressure_ranks.iloc[-1][feature]
        )

        pressure_details.append({
            "name": INDICATOR_LABELS[feature],
            "feature": feature,
            "current_value": round(current_value, 4),
            "historical_percentile": round(percentile, 2),
            "status": get_indicator_status(percentile)
        })

    # Build contextual indicator details.
    context_details = []

    for feature in CONTEXT_INDICATORS:

        value = latest[feature]

        if pd.isna(value):
            continue

        historical_values = historical[feature].dropna()

        if historical_values.empty:
            continue

        percentile = float(
            (historical_values <= value).mean() * 100
        )

        context_details.append({
            "name": INDICATOR_LABELS[feature],
            "feature": feature,
            "current_value": round(float(value), 4),
            "historical_percentile": round(percentile, 2)
        })

    # Existing actual model forecasts.
    forecasts = get_baseline_forecasts()

    return {
        "feature_date": latest["date"].strftime("%Y-%m-%d"),

        "risk_level": risk_level,

        "composite_pressure_score": round(
            current_score, 2
        ),

        "historical_score_percentile": round(
            score_percentile, 2
        ),

        "historical_thresholds": {
            "low_moderate": round(
                float(thresholds.loc[0.25]), 2
            ),
            "moderate_high": round(
                float(thresholds.loc[0.50]), 2
            ),
            "upper_quartile": round(
                float(thresholds.loc[0.75]), 2
            )
        },

        "pressure_indicators": pressure_details,

        "context_indicators": context_details,

        "forecasts": forecasts["forecasts"],

        "methodology": {
            "score_method": "Equal-weighted historical percentile rank",
            "indicator_count": len(PRESSURE_INDICATORS),
            "risk_classification": (
                "Low: below 50th historical percentile; "
                "Moderate: 50th to below 75th; "
                "High: 75th percentile or above."
            ),
            "interpretation": (
                "Exploratory historical inflation-pressure indicator, "
                "not an official economic risk rating."
            )
        }
    }
