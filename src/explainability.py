
from pathlib import Path
import warnings

import joblib
import numpy as np
import pandas as pd
import shap
import matplotlib.pyplot as plt


# --------------------------------------------------
# 1. PROJECT PATHS
# --------------------------------------------------

ROOT = Path(__file__).resolve().parents[1]

DATA_PATH = ROOT / "Feature Engineering" / "model_features.csv"
MODEL_PATH = ROOT / "models" / "best_final_h1.pkl"
METADATA_PATH = ROOT / "models" / "best_model.pkl"

OUTPUT_DIR = ROOT / "reports"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


# --------------------------------------------------
# 2. LOAD DATA AND TRAINED MODEL
# --------------------------------------------------

print("Loading dataset and trained model...")

df = pd.read_csv(DATA_PATH)
metadata = joblib.load(METADATA_PATH)
model = joblib.load(MODEL_PATH)

feature_cols = metadata["feature_cols"]

missing = [c for c in feature_cols if c not in df.columns]

if missing:
    raise ValueError(f"Missing model features: {missing}")


# One-month-ahead inflation target
target = df["inflation_yoy"].shift(-1)

# Keep rows with known one-month-ahead targets
valid = target.notna()

X = df.loc[valid, feature_cols].copy()
dates = df.loc[valid, "date"].reset_index(drop=True)

if X.isna().any().any():
    raise ValueError("Missing values found in model features.")

if len(X) == 0:
    raise ValueError("No valid observations available.")

print("Model:", type(model).__name__)
print("Feature count:", len(feature_cols))
print("Valid observations:", len(X))


# --------------------------------------------------
# 3. SELECT OBSERVATIONS FOR EXPLANATION
# --------------------------------------------------

# Explain the latest 100 valid observations
X_explain = X.tail(min(100, len(X))).copy()
explanation_dates = dates.tail(len(X_explain)).reset_index(drop=True)

print("Observations selected for SHAP:", len(X_explain))


# --------------------------------------------------
# 4. CALCULATE SHAP VALUES
# --------------------------------------------------

print("Calculating SHAP values...")

explainer = shap.TreeExplainer(model)
shap_values = explainer(X_explain)

print("SHAP calculation completed.")
print("SHAP matrix shape:", shap_values.values.shape)


# --------------------------------------------------
# 5. SAVE SHAP VALUES
# --------------------------------------------------

shap_df = pd.DataFrame(
    shap_values.values,
    columns=[f"SHAP_{c}" for c in feature_cols]
)

shap_df.insert(0, "date", explanation_dates)

shap_csv = OUTPUT_DIR / "shap_values.csv"
shap_df.to_csv(shap_csv, index=False)


# --------------------------------------------------
# 6. FEATURE IMPORTANCE
# --------------------------------------------------

importance = pd.DataFrame({
    "feature": feature_cols,
    "mean_absolute_shap": np.abs(shap_values.values).mean(axis=0)
})

importance = importance.sort_values(
    "mean_absolute_shap",
    ascending=False
)

importance.to_csv(
    OUTPUT_DIR / "feature_importance.csv",
    index=False
)

print("\nTop 10 influential features:")
print(importance.head(10).to_string(index=False))


# --------------------------------------------------
# 7. GLOBAL SUMMARY PLOT
# --------------------------------------------------

plt.figure()

shap.plots.beeswarm(
    shap_values,
    max_display=20,
    show=False
)

plt.title("SHAP Summary - One-Month Inflation Forecast")
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "shap_summary.png",
    dpi=300,
    bbox_inches="tight"
)

plt.close()


# --------------------------------------------------
# 8. GLOBAL FEATURE IMPORTANCE PLOT
# --------------------------------------------------

plt.figure()

shap.plots.bar(
    shap_values,
    max_display=20,
    show=False
)

plt.title("SHAP Feature Importance - One-Month Forecast")
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "SHAP_Bar.png",
    dpi=300,
    bbox_inches="tight"
)

plt.close()


# --------------------------------------------------
# 9. LOCAL EXPLANATION - LATEST OBSERVATION
# --------------------------------------------------

latest_explanation = shap_values[-1]

plt.figure()

shap.plots.waterfall(
    latest_explanation,
    max_display=15,
    show=False
)

plt.title("SHAP Waterfall - Latest Observation")
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "SHAP_Waterfall.png",
    dpi=300,
    bbox_inches="tight"
)

plt.close()


# --------------------------------------------------
# 10. SAVE LATEST PREDICTION DETAILS
# --------------------------------------------------

latest_X = X_explain.tail(1)

latest_prediction = float(model.predict(latest_X)[0])
latest_date = str(explanation_dates.iloc[-1])

latest_actual = float(target.loc[X_explain.index[-1]])

report = f"""# M3 - Explainable AI Report

## Model Information
- Model: XGBoost Regressor
- Forecast horizon: 1 month ahead
- Number of input features: {len(feature_cols)}
- Observations explained: {len(X_explain)}
- Latest observation date: {latest_date}

## Latest Prediction
- Predicted inflation YoY: {latest_prediction:.6f}
- Actual next-month inflation YoY: {latest_actual:.6f}

## Method
SHAP TreeExplainer was used to calculate feature contributions
for the trained XGBoost regression model.

Global explanations use mean absolute SHAP values.
Local explanation uses a SHAP waterfall plot.

## Important Interpretation
Positive SHAP values increase the model prediction relative
to its expected value. Negative SHAP values decrease it.

These are model explanations, not proof of causal relationships.

The final model was refitted on available labeled observations.
The explanations are therefore in-sample model explanations,
not independent test-set performance measurements.

## Generated Files
- shap_values.csv
- feature_importance.csv
- shap_summary.png
- SHAP_Bar.png
- SHAP_Waterfall.png
"""

(OUTPUT_DIR / "M3_Report.md").write_text(
    report,
    encoding="utf-8"
)


# --------------------------------------------------
# 11. COMPLETION
# --------------------------------------------------

print("\n--------------------------------")
print("M3 SHAP ANALYSIS COMPLETED")
print("--------------------------------")

print("Latest observation:", latest_date)
print("Latest prediction:", latest_prediction)
print("Outputs saved in:", OUTPUT_DIR)
