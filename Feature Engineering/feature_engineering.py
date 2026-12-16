"""
feature_engineering.py
Inflation Forecasting Engine - Member 4 (ML Data Engineer)

Turns Member 2's cleaned dataset into a model-ready feature table for
3-, 6- and 12-month-ahead inflation forecasts.

Outputs (written next to this script unless --out-dir is given):
    model_features.csv       features + targets, one row per forecast month
    feature_dictionary.md    every column with its formula and source

Usage:
    python feature_engineering.py --input "<path to final_corrected_dataset.csv>"

Leakage rule
------------
Each row t is a "forecast origin": the month in which the forecast is made.
* Features use only data from month t and earlier (rolling windows end at t,
  lags look back from t). Month t's data is known at the forecast origin.
* Targets are future values: target_h3 = inflation YoY at t+3, etc.
So no feature ever sees the target month or anything after the origin.
"""

import argparse
from pathlib import Path

import numpy as np
import pandas as pd

# ---------------------------------------------------------------------------
# Settings
# ---------------------------------------------------------------------------
VALUE_COLS = ["cpi", "fed_funds", "unemployment", "oil_price", "core_cpi",
              "ppi", "m2", "hourly_earnings", "industrial_prod", "treasury_10y"]

END_DATE = "2026-10-01"        # Nov 2026 has unreleased PPI, M2, industrial production
HORIZONS = [3, 6, 12]          # months ahead (agreed with the team)
OWN_LAGS = [1, 2, 3, 6, 12]    # from time-series analysis (ACF / PACF)
ROLL_WINDOWS = [3, 6, 12]
DRIVER_LAGS = [0, 3, 6, 12]    # economic drivers act with a delay

# Index / dollar series -> converted to YoY % growth (levels trend upward)
GROWTH_SERIES = {
    "oil_price": "oil",
    "ppi": "ppi",
    "m2": "m2",
    "hourly_earnings": "wages",
    "industrial_prod": "indpro",
}

# Column registry used to write the feature dictionary
DICT = []


def register(name, group, formula, source, notes=""):
    DICT.append({"feature": name, "group": group, "formula": formula,
                 "source": source, "notes": notes})


# ---------------------------------------------------------------------------
# Steps
# ---------------------------------------------------------------------------
def load_data(path):
    raw = pd.read_csv(path, parse_dates=["date"], index_col="date").sort_index()
    missing = [c for c in VALUE_COLS if c not in raw.columns]
    if missing:
        raise ValueError(f"Missing columns in input: {missing}")

    df = raw.loc[:END_DATE, VALUE_COLS].copy()
    if df.isna().any().any():
        raise ValueError("Input has missing values up to END_DATE:\n"
                         + str(df.isna().sum()[df.isna().sum() > 0]))
    if pd.infer_freq(df.index) != "MS":
        raise ValueError("Dates are not continuous monthly (MS) data")

    imputed_cols = [c for c in raw.columns if c.endswith("_imputed")]
    imputed = raw.loc[:END_DATE, imputed_cols].any(axis=1) if imputed_cols else False
    return df, imputed


def add_inflation(df, out):
    out["inflation_yoy"] = df["cpi"].pct_change(12) * 100
    out["inflation_mom"] = df["cpi"].pct_change(1) * 100
    out["core_inflation_yoy"] = df["core_cpi"].pct_change(12) * 100
    register("inflation_yoy", "Inflation", "(CPI_t / CPI_t-12 - 1) x 100", "cpi",
             "Headline inflation at the forecast month; also the target variable")
    register("inflation_mom", "Inflation", "(CPI_t / CPI_t-1 - 1) x 100", "cpi")
    register("core_inflation_yoy", "Inflation", "(CoreCPI_t / CoreCPI_t-12 - 1) x 100", "core_cpi",
             "Underlying inflation without food and energy")


def add_own_lags(out):
    for k in OWN_LAGS:
        out[f"inflation_yoy_lag{k}"] = out["inflation_yoy"].shift(k)
        register(f"inflation_yoy_lag{k}", "Inflation lags", f"inflation_yoy at t-{k}", "cpi",
                 "Lag chosen from ACF/PACF analysis")
    for k in [1, 2, 3]:
        out[f"inflation_mom_lag{k}"] = out["inflation_mom"].shift(k)
        register(f"inflation_mom_lag{k}", "Inflation lags", f"inflation_mom at t-{k}", "cpi")
    for k in [3, 6, 12]:
        out[f"core_inflation_yoy_lag{k}"] = out["core_inflation_yoy"].shift(k)
        register(f"core_inflation_yoy_lag{k}", "Inflation lags",
                 f"core_inflation_yoy at t-{k}", "core_cpi")


def add_base_effects(out):
    """Monthly inflation that will leave the YoY window before the target month.

    YoY at t+h ~= YoY at t + (new months t+1..t+h) - (old months t-11..t-12+h).
    The old months are already known at t, so their sum is a valid feature.
    """
    mom = out["inflation_mom"]
    for h in HORIZONS:
        if h >= 12:
            continue  # for h = 12 the whole window is replaced; equals inflation_yoy
        # months t-11 ... t-12+h  ->  rolling sum of h values ending at t-12+h
        out[f"base_effect_h{h}"] = mom.shift(12 - h).rolling(h).sum()
        register(f"base_effect_h{h}", "Base effect",
                 f"sum of inflation_mom over t-11 ... t-{12 - h}", "cpi",
                 f"Monthly inflation that drops out of the YoY window by t+{h}")
    out["base_effect_next"] = mom.shift(11)
    register("base_effect_next", "Base effect", "inflation_mom at t-11", "cpi",
             "Month that drops out of the YoY window next month (lag-12 pattern in ACF)")


def add_rolling(out):
    for w in ROLL_WINDOWS:
        out[f"inflation_yoy_rollmean{w}"] = out["inflation_yoy"].rolling(w).mean()
        out[f"inflation_yoy_rollstd{w}"] = out["inflation_yoy"].rolling(w).std()
        register(f"inflation_yoy_rollmean{w}", "Rolling statistics",
                 f"mean of inflation_yoy over t-{w - 1} ... t", "cpi", "Smoothed recent level")
        register(f"inflation_yoy_rollstd{w}", "Rolling statistics",
                 f"std of inflation_yoy over t-{w - 1} ... t", "cpi",
                 "Volatility / regime indicator")
    for w in [3, 6]:
        out[f"inflation_mom_rollmean{w}"] = out["inflation_mom"].rolling(w).mean()
        register(f"inflation_mom_rollmean{w}", "Rolling statistics",
                 f"mean of inflation_mom over t-{w - 1} ... t", "cpi", "Recent momentum")


def add_growth(df, out):
    for col, short in GROWTH_SERIES.items():
        g = df[col].pct_change(12) * 100
        for k in DRIVER_LAGS:
            name = f"{short}_yoy" if k == 0 else f"{short}_yoy_lag{k}"
            out[name] = g.shift(k)
            register(name, "Economic growth",
                     f"YoY % change of {col}" + ("" if k == 0 else f" at t-{k}"), col)
    out["oil_mom"] = df["oil_price"].pct_change(1) * 100
    register("oil_mom", "Economic growth", "MoM % change of oil_price", "oil_price",
             "Fast energy shock signal")


def add_rates_and_labour(df, out):
    for col in ["fed_funds", "unemployment", "treasury_10y"]:
        out[col] = df[col]
        register(col, "Rates & labour", f"{col} at t (level, %)", col)
        out[f"{col}_chg12"] = df[col].diff(12)
        register(f"{col}_chg12", "Rates & labour",
                 f"{col}_t - {col}_t-12 (percentage points)", col)
    for k in [6, 12]:
        out[f"fed_funds_lag{k}"] = df["fed_funds"].shift(k)
        register(f"fed_funds_lag{k}", "Rates & labour", f"fed_funds at t-{k}", "fed_funds",
                 "Monetary policy acts with a long lag")
    out["term_spread"] = df["treasury_10y"] - df["fed_funds"]
    register("term_spread", "Rates & labour", "treasury_10y - fed_funds", "treasury_10y, fed_funds",
             "Yield-curve slope; signals the economic outlook")
    out["real_fed_funds"] = df["fed_funds"] - out["inflation_yoy"]
    register("real_fed_funds", "Rates & labour", "fed_funds - inflation_yoy", "fed_funds, cpi",
             "How tight monetary policy is after inflation")


def add_calendar(out):
    out["month"] = out.index.month
    out["quarter"] = out.index.quarter
    note = "Optional. Seasonal strength 0.00 in time-series analysis; not recommended for modelling"
    register("month", "Calendar", "calendar month (1-12) of t", "date", note)
    register("quarter", "Calendar", "calendar quarter (1-4) of t", "date", note)


def add_targets(out):
    for h in HORIZONS:
        out[f"target_h{h}"] = out["inflation_yoy"].shift(-h)
        register(f"target_h{h}", "Target",
                 f"inflation_yoy at t+{h}", "cpi",
                 f"What the {h}-month model predicts. Empty for the last {h} rows "
                 "(future not known yet); use those rows for the live forecast")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def build_features(path):
    DICT.clear()
    df, imputed = load_data(path)
    out = pd.DataFrame(index=df.index)

    add_inflation(df, out)
    add_own_lags(out)
    add_base_effects(out)
    add_rolling(out)
    add_growth(df, out)
    add_rates_and_labour(df, out)
    add_calendar(out)
    add_targets(out)

    out["is_imputed"] = imputed
    register("is_imputed", "Metadata", "True if any input value in month t was imputed",
             "Member 2 *_imputed flags", "Not a model feature; for reference only")

    # Drop warm-up rows where features are not yet available (lags + YoY need 24 months)
    target_cols = [c for c in out.columns if c.startswith("target_")]
    feature_cols = [c for c in out.columns if c not in target_cols + ["is_imputed"]]
    out = out.dropna(subset=feature_cols)
    out.index.name = "date"
    return out, feature_cols, target_cols


def check_no_leakage(out):
    """Sanity checks: targets are true future values, features have no gaps."""
    for h in HORIZONS:
        t = out[f"target_h{h}"].dropna()
        future = out["inflation_yoy"].shift(-h).reindex(t.index)
        assert np.allclose(t, future), f"target_h{h} does not match inflation_yoy at t+{h}"
    feature_cols = [c for c in out.columns if not c.startswith("target_") and c != "is_imputed"]
    assert out[feature_cols].isna().sum().sum() == 0, "Features contain missing values"


def write_dictionary(path, out, feature_cols, target_cols):
    lines = [
        "# Feature Dictionary - Inflation Forecasting Engine",
        "",
        f"- Rows: {len(out)} ({out.index.min():%b %Y} to {out.index.max():%b %Y})",
        f"- Features: {len(feature_cols)} | Targets: {len(target_cols)} ({', '.join(target_cols)})",
        "- Each row t is a forecast origin. Features use data up to and including t; "
        "targets are inflation YoY at t+3, t+6 and t+12.",
        "- Inflation in month t is published in month t+1; treat month t as known at the forecast origin.",
        "- Index and dollar series are used as YoY % growth because their levels trend upward.",
        "",
        "| Feature | Group | Formula | Source column | Notes |",
        "|---|---|---|---|---|",
    ]
    for d in DICT:
        lines.append(f"| `{d['feature']}` | {d['group']} | {d['formula']} | {d['source']} | {d['notes']} |")
    Path(path).write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    here = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(description="Build model-ready inflation features")
    parser.add_argument("--input", required=True, help="Path to final_corrected_dataset.csv")
    parser.add_argument("--out-dir", default=str(here), help="Folder for the outputs")
    args = parser.parse_args()

    out, feature_cols, target_cols = build_features(args.input)
    check_no_leakage(out)

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    out.to_csv(out_dir / "model_features.csv")
    write_dictionary(out_dir / "feature_dictionary.md", out, feature_cols, target_cols)

    print(f"Rows: {len(out)}  ({out.index.min().date()} to {out.index.max().date()})")
    print(f"Features: {len(feature_cols)}  Targets: {target_cols}")
    for c in target_cols:
        print(f"  {c}: {out[c].notna().sum()} rows with a known target")
    print(f"Saved: {out_dir / 'model_features.csv'}")
    print(f"Saved: {out_dir / 'feature_dictionary.md'}")


if __name__ == "__main__":
    main()
