"""
Economic Overview service.

Builds one response for the Economic Overview page from all 10 FRED
indicators: KPI cards, inflation history, price-pressure drivers,
inflation regimes, forecasts, SHAP drivers, model performance and risk.
"""

from pathlib import Path

import pandas as pd
from fastapi import HTTPException

from backend.risk_service import get_risk_analysis


ROOT = Path(__file__).resolve().parents[1]
FEATURES_PATH = ROOT / "Feature Engineering" / "model_features.csv"
RAW_PATH = (
    ROOT
    / "Data Cleaning and Preproccesing"
    / "Final Cleaned ,filled and treated datasets"
    / "final_corrected_dataset.csv"
)
FORECAST_PATH = ROOT / "reports" / "future_forecast.csv"
COMPARISON_PATH = ROOT / "reports" / "model_comparison.csv"
SHAP_PATH = ROOT / "Explainable AI" / "feature_importance.csv"

MODEL_NAMES = {
    "xgboost": "XGBoost",
    "random_forest": "Random Forest",
    "moving_avg": "Moving average",
    "arima": "ARIMA",
    "sarima": "SARIMA",
    "naive": "Naive",
}

SHAP_LABELS = {
    "inflation_yoy": "Current inflation",
    "base_effect_next": "Base effect (next month)",
    "inflation_yoy_rollmean3": "3-month avg inflation",
    "inflation_mom_rollmean6": "6-month avg monthly inflation",
    "oil_mom": "Oil price (monthly)",
    "wages_yoy": "Wage growth",
    "oil_yoy": "Oil price (yearly)",
    "inflation_yoy_lag1": "Inflation last month",
    "core_inflation_yoy": "Core inflation",
    "base_effect_h6": "Base effect (6 months)",
}

# (key, label, column, unit, up_adds_pressure)
# Lower unemployment means a tighter labour market, which adds pressure.
KPI_SPECS = [
    ("headline", "Headline inflation (YoY)", "inflation_yoy", "%", True),
    ("core", "Core inflation (YoY)", "core_inflation_yoy", "%", True),
    ("fed_funds", "Fed funds rate", "fed_funds", "%", True),
    ("unemployment", "Unemployment", "unemployment", "%", False),
    ("oil", "WTI crude oil", "oil_price", "$", True),
    ("treasury_10y", "10-year Treasury", "treasury_10y", "%", True),
]

DRIVER_SPECS = [
    ("Oil price", "oil_yoy"),
    ("Producer prices (PPI)", "ppi_yoy"),
    ("Money supply (M2)", "m2_yoy"),
    ("Hourly wages", "wages_yoy"),
    ("Industrial output", "indpro_yoy"),
]


def _round(value, digits=2):
    return None if pd.isna(value) else round(float(value), digits)


def _load_data():
    features = pd.read_csv(FEATURES_PATH, parse_dates=["date"]).set_index("date")
    raw = pd.read_csv(RAW_PATH, parse_dates=["date"]).set_index("date")

    # Keep months that have features (Nov 2026 is incomplete in the raw data)
    features["oil_price"] = raw["oil_price"].reindex(features.index)
    return features.sort_index()


def _kpis(df):
    latest = df.index.max()
    year_ago = latest - pd.DateOffset(years=1)
    cards = []

    for key, label, column, unit, up_adds_pressure in KPI_SPECS:
        value = df.loc[latest, column]
        previous = df.loc[year_ago, column]

        if unit == "$":
            change = (value / previous - 1) * 100
            change_text = f"{change:+.1f}% vs {year_ago:%b %Y}"
        else:
            change = value - previous
            change_text = f"{change:+.2f} pp vs {year_ago:%b %Y}"

        cards.append({
            "key": key,
            "label": label,
            "value": _round(value),
            "unit": unit,
            "change": _round(change),
            "change_text": change_text.replace("-", "−"),
            "adds_pressure": bool((change > 0) == up_adds_pressure) if change != 0 else None,
            "sparkline": [_round(v) for v in df[column].iloc[-12:]],
        })

    return cards


def _forecasts():
    forecast = pd.read_csv(FORECAST_PATH)
    comparison = pd.read_csv(COMPARISON_PATH)
    rows = []

    for _, row in forecast.sort_values("horizon").iterrows():
        match = comparison[
            (comparison["horizon"] == row["horizon"])
            & (comparison["model"] == row["model"])
        ]
        mae = match["MAE"].iloc[0] if not match.empty else None
        vs_naive = match["MAE_vs_naive_%"].iloc[0] if not match.empty else None

        rows.append({
            "horizon": int(row["horizon"]),
            "target_month": pd.Timestamp(row["target_month"]).strftime("%b %Y"),
            "model": MODEL_NAMES.get(row["model"], row["model"]),
            "forecast": _round(row["forecast_inflation_yoy"]),
            "mae": _round(mae, 3),
            "vs_naive_pct": _round(vs_naive, 1),
        })

    return rows


def _shap_drivers(limit=6):
    if not SHAP_PATH.exists():
        return []

    shap = pd.read_csv(SHAP_PATH).sort_values("mean_absolute_shap", ascending=False)
    return [
        {
            "feature": row["feature"],
            "label": SHAP_LABELS.get(row["feature"], row["feature"]),
            "value": _round(row["mean_absolute_shap"], 3),
        }
        for _, row in shap.head(limit).iterrows()
    ]


def get_economic_overview(start_year: int = 2016, end_year: int = 2026):
    if start_year > end_year:
        raise HTTPException(status_code=400, detail="start_year must not be after end_year")

    df = _load_data()
    first_year, last_year = df.index.min().year, df.index.max().year

    if end_year < first_year or start_year > last_year:
        raise HTTPException(
            status_code=400,
            detail=f"Data is available from {first_year} to {last_year}",
        )

    period = df.loc[f"{start_year}-01-01":f"{end_year}-12-31"]
    inflation = period["inflation_yoy"]

    regimes = [
        {"label": "Below 2%", "share": _round((inflation < 2).mean() * 100, 1)},
        {"label": "2–4%", "share": _round(((inflation >= 2) & (inflation <= 4)).mean() * 100, 1)},
        {"label": "Above 4%", "share": _round((inflation > 4).mean() * 100, 1)},
    ]

    risk = get_risk_analysis()
    latest = df.index.max()

    return {
        "status": "success",
        "latest_date": latest.strftime("%Y-%m-%d"),
        "data_range": {"first_year": int(first_year), "last_year": int(last_year)},
        "selected_range": {"start_year": start_year, "end_year": end_year, "months": int(len(period))},
        "kpis": _kpis(df),
        "inflation_history": [
            {
                "date": date.strftime("%Y-%m"),
                "headline": _round(row["inflation_yoy"]),
                "core": _round(row["core_inflation_yoy"]),
            }
            for date, row in period.iterrows()
        ],
        "drivers": [
            {"label": label, "value": _round(df.loc[latest, column], 1)}
            for label, column in DRIVER_SPECS
        ],
        "regimes": regimes,
        "forecasts": _forecasts(),
        "shap_drivers": _shap_drivers(),
        "risk": {
            "level": risk.get("risk_level"),
            "score": risk.get("composite_pressure_score"),
        },
    }
