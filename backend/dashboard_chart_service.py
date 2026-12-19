
import pandas as pd
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

FEATURES_PATH = ROOT / "Feature Engineering" / "model_features.csv"


def get_dashboard_chart_data():

    df = pd.read_csv(
        FEATURES_PATH,
        parse_dates=["date"]
    )

    if df.empty:
        raise ValueError("Dashboard chart dataset is empty.")

    required_columns = [
        "date",
        "inflation_yoy",
        "core_inflation_yoy"
    ]

    for column in required_columns:
        if column not in df.columns:
            raise ValueError(f"Missing required column: {column}")

    df = df[required_columns].copy()

    df = df.dropna(
        subset=["date", "inflation_yoy", "core_inflation_yoy"]
    )

    df = df.sort_values("date")
    df = df.tail(120)

    chart_data = []

    for _, row in df.iterrows():
        chart_data.append({
            "date": row["date"].strftime("%Y-%m-%d"),
            "inflation": round(float(row["inflation_yoy"]), 4),
            "core_inflation": round(float(row["core_inflation_yoy"]), 4)
        })

    return {
        "status": "success",
        "data_source": "model_features.csv",
        "total_records": len(chart_data),
        "chart_data": chart_data
    }


def get_economic_indicators_data():

    df = pd.read_csv(
        FEATURES_PATH,
        parse_dates=["date"]
    )

    if df.empty:
        raise ValueError("Economic indicators dataset is empty.")

    required_columns = [
        "date",
        "ppi_yoy",
        "unemployment",
        "fed_funds"
    ]

    for column in required_columns:
        if column not in df.columns:
            raise ValueError(f"Missing required column: {column}")

    df = df[required_columns].copy()

    df = df.dropna(
        subset=required_columns
    )

    df = df.sort_values("date")
    df = df.tail(120)

    chart_data = []

    for _, row in df.iterrows():
        chart_data.append({
            "date": row["date"].strftime("%Y-%m-%d"),
            "ppi": round(float(row["ppi_yoy"]), 4),
            "unemployment": round(float(row["unemployment"]), 4),
            "fed_funds": round(float(row["fed_funds"]), 4)
        })

    return {
        "status": "success",
        "data_source": "model_features.csv",
        "total_records": len(chart_data),
        "chart_data": chart_data
    }
