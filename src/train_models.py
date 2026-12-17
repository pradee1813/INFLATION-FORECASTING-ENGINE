"""
train_models.py
Inflation Forecasting Engine - Member 1 (Forecasting Model Development)

Trains and compares forecasting models for U.S. inflation (CPI year-over-year %)
at several horizons, picks the best model per horizon and saves it.

Models
    naive          next value = current inflation (benchmark every model must beat)
    moving_avg     next value = mean of the last 3 months of inflation
    arima          ARIMA(2,0,0) on inflation YoY  (AR(2) from the PACF analysis)
    sarima         SARIMA(2,0,0)(0,0,1)[12]       (adds the lag-12 base effect)
    random_forest  direct model per horizon on the engineered features
    xgboost        direct model per horizon on the engineered features

Inputs
    Feature Engineering/model_features.csv   (from feature_engineering.py)

Outputs (repo root)
    models/<model>_h<h>.pkl          every trained ML / ARIMA model
    models/best_model.pkl            best model per horizon + feature list
    reports/model_comparison.csv     MAE, RMSE, MAPE per model and horizon
    reports/test_predictions.csv     date, target_date, horizon, model, actual, predicted
    reports/future_forecast.csv      forecast from the latest month, best model per horizon

Usage (from the repo root)
    python src/train_models.py
    python src/train_models.py --horizons 3 6 12 --train-end 2023-10-01

Leakage rules
    * Train/test split is by date. A training row is used only if its TARGET month
      is on or before --train-end, so no training target falls in the test period.
    * Test rows are forecast origins from --train-end onward.
    * ARIMA/SARIMA parameters are estimated on training data only; in the test
      period they are updated with each new month of data (no refitting).
"""

import argparse
import warnings
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from statsmodels.tsa.statespace.sarimax import SARIMAX

try:
    from xgboost import XGBRegressor
    HAS_XGB = True
except ImportError:  # still runs without xgboost installed
    HAS_XGB = False

warnings.filterwarnings("ignore")

ROOT = Path(__file__).resolve().parents[1]
FEATURES_PATH = ROOT / "Feature Engineering" / "model_features.csv"
MODELS_DIR = ROOT / "models"
REPORTS_DIR = ROOT / "reports"

SEED = 42
DEFAULT_HORIZONS = [1, 3, 6, 12]
DEFAULT_TRAIN_END = "2023-10-01"   # last TARGET month allowed in training

# Columns that are not model inputs
NON_FEATURES = {"is_imputed", "month", "quarter"}


# ---------------------------------------------------------------------------
# Data
# ---------------------------------------------------------------------------
def load_features(path=FEATURES_PATH):
    df = pd.read_csv(path, parse_dates=["date"], index_col="date").sort_index()
    target_cols = [c for c in df.columns if c.startswith("target_")]
    feature_cols = [c for c in df.columns if c not in NON_FEATURES and c not in target_cols]
    return df, feature_cols


def make_target(df, h):
    """Inflation YoY h months after each forecast origin."""
    return df["inflation_yoy"].shift(-h)


def split(df, h, train_end):
    """Return train and test origin dates for horizon h."""
    target = make_target(df, h)
    target_date = df.index + pd.DateOffset(months=h)
    known = target.notna()
    train_idx = df.index[known & (target_date <= train_end)]
    test_idx = df.index[known & (df.index >= train_end)]
    return train_idx, test_idx


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------
def predict_naive(df, idx):
    return df.loc[idx, "inflation_yoy"].values


def predict_moving_avg(df, idx):
    return df.loc[idx, "inflation_yoy_rollmean3"].values


def fit_arima(series, seasonal):
    order = (2, 0, 0)
    seasonal_order = (0, 0, 1, 12) if seasonal else (0, 0, 0, 0)
    model = SARIMAX(series, order=order, seasonal_order=seasonal_order, trend="c",
                    enforce_stationarity=False, enforce_invertibility=False)
    return model.fit(disp=False)


def predict_arima(fitted, full_series, idx, h):
    """h-step forecast from each origin, using data up to that origin only."""
    preds = []
    for origin in idx:
        res = fitted.apply(full_series.loc[:origin])   # same parameters, more data
        preds.append(res.forecast(h).iloc[-1])
    return np.array(preds)


def make_ml_models():
    models = {
        "random_forest": RandomForestRegressor(
            n_estimators=300, min_samples_leaf=3, max_features=0.5,
            random_state=SEED, n_jobs=-1),
    }
    if HAS_XGB:
        models["xgboost"] = XGBRegressor(
            n_estimators=400, learning_rate=0.03, max_depth=3, subsample=0.8,
            colsample_bytree=0.8, random_state=SEED, n_jobs=-1)
    return models


# ---------------------------------------------------------------------------
# Metrics
# ---------------------------------------------------------------------------
def metrics(actual, predicted):
    err = actual - predicted
    mae = np.mean(np.abs(err))
    rmse = np.sqrt(np.mean(err ** 2))
    # MAPE is unstable when inflation is near 0; report it with that caution
    nonzero = np.abs(actual) > 0.5
    mape = np.mean(np.abs(err[nonzero] / actual[nonzero])) * 100 if nonzero.any() else np.nan
    return mae, rmse, mape


# ---------------------------------------------------------------------------
# Training
# ---------------------------------------------------------------------------
def run(horizons, train_end):
    train_end = pd.Timestamp(train_end)
    df, feature_cols = load_features()
    series = df["inflation_yoy"].asfreq("MS")
    MODELS_DIR.mkdir(exist_ok=True)
    REPORTS_DIR.mkdir(exist_ok=True)

    # ARIMA/SARIMA: fit once on data up to train_end (parameters do not see the test period)
    arima_fits = {
        "arima": fit_arima(series.loc[:train_end], seasonal=False),
        "sarima": fit_arima(series.loc[:train_end], seasonal=True),
    }

    rows, preds_out, best = [], [], {}
    for h in horizons:
        train_idx, test_idx = split(df, h, train_end)
        y = make_target(df, h)
        y_test = y.loc[test_idx].values
        print(f"\nHorizon {h:>2} months | train origins {len(train_idx)} "
              f"({train_idx.min():%b %Y}-{train_idx.max():%b %Y}) | test origins {len(test_idx)} "
              f"({test_idx.min():%b %Y}-{test_idx.max():%b %Y})")

        predictions = {
            "naive": predict_naive(df, test_idx),
            "moving_avg": predict_moving_avg(df, test_idx),
        }
        for name, fitted in arima_fits.items():
            predictions[name] = predict_arima(fitted, series, test_idx, h)

        for name, model in make_ml_models().items():
            model.fit(df.loc[train_idx, feature_cols], y.loc[train_idx])
            predictions[name] = model.predict(df.loc[test_idx, feature_cols])
            joblib.dump(model, MODELS_DIR / f"{name}_h{h}.pkl")

        naive_mae = metrics(y_test, predictions["naive"])[0]
        for name, p in predictions.items():
            mae, rmse, mape = metrics(y_test, p)
            rows.append({"horizon": h, "model": name, "MAE": mae, "RMSE": rmse,
                         "MAPE_%": mape, "MAE_vs_naive_%": (1 - mae / naive_mae) * 100,
                         "test_origins": len(test_idx)})
            for d, a, pr in zip(test_idx, y_test, p):
                preds_out.append({"date": d.date(), "target_date": (d + pd.DateOffset(months=h)).date(),
                                  "horizon": h, "model": name, "actual": a, "predicted": pr})

        comp_h = pd.DataFrame([r for r in rows if r["horizon"] == h]).sort_values("RMSE")
        print(comp_h[["model", "MAE", "RMSE", "MAE_vs_naive_%"]].round(3).to_string(index=False))
        best[h] = comp_h.iloc[0]["model"]
        print(f"Best for {h}-month horizon: {best[h]}")

    # Save ARIMA/SARIMA parameters (without the stored data, to keep files small)
    for name, fitted in arima_fits.items():
        fitted.save(MODELS_DIR / f"{name}.pkl", remove_data=True)

    comparison = pd.DataFrame(rows).sort_values(["horizon", "RMSE"])
    comparison.round(4).to_csv(REPORTS_DIR / "model_comparison.csv", index=False)
    pd.DataFrame(preds_out).to_csv(REPORTS_DIR / "test_predictions.csv", index=False)

    future = forecast_future(df, feature_cols, series, best)
    future.to_csv(REPORTS_DIR / "future_forecast.csv", index=False)

    joblib.dump({"best_model_per_horizon": best, "feature_cols": feature_cols,
                 "train_end": str(train_end.date()), "horizons": horizons},
                MODELS_DIR / "best_model.pkl")

    print("\nFuture forecast (best model per horizon):")
    print(future.round(2).to_string(index=False))
    print(f"\nSaved: {REPORTS_DIR / 'model_comparison.csv'}")
    print(f"Saved: {REPORTS_DIR / 'test_predictions.csv'}")
    print(f"Saved: {REPORTS_DIR / 'future_forecast.csv'}")
    print(f"Saved: {MODELS_DIR / 'best_model.pkl'} and individual models in {MODELS_DIR}")


def forecast_future(df, feature_cols, series, best):
    """Refit the best model on all known data and forecast from the latest month."""
    origin = df.index.max()
    out = []
    for h, name in best.items():
        if name == "naive":
            value = df.loc[origin, "inflation_yoy"]
        elif name == "moving_avg":
            value = df.loc[origin, "inflation_yoy_rollmean3"]
        elif name in ("arima", "sarima"):
            fitted = fit_arima(series, seasonal=(name == "sarima"))
            value = fitted.forecast(h).iloc[-1]
        else:
            y = make_target(df, h)
            known = y.notna()
            model = make_ml_models()[name]
            model.fit(df.loc[known, feature_cols], y[known])
            value = model.predict(df.loc[[origin], feature_cols])[0]
            joblib.dump(model, MODELS_DIR / f"best_final_h{h}.pkl")
        out.append({"forecast_made": origin.date(),
                    "target_month": (origin + pd.DateOffset(months=h)).date(),
                    "horizon": h, "model": name, "forecast_inflation_yoy": value})
    return pd.DataFrame(out)


def main():
    parser = argparse.ArgumentParser(description="Train and compare inflation forecasting models")
    parser.add_argument("--horizons", type=int, nargs="+", default=DEFAULT_HORIZONS)
    parser.add_argument("--train-end", default=DEFAULT_TRAIN_END,
                        help="Last target month used for training (YYYY-MM-DD)")
    args = parser.parse_args()
    if not HAS_XGB:
        print("xgboost not installed - skipping XGBoost (pip install xgboost)")
    run(args.horizons, args.train_end)


if __name__ == "__main__":
    main()
