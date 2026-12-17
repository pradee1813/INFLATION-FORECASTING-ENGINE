# Explainable AI Using SHAP

## 1. Project Overview

This module implements Explainable AI (XAI) using SHAP (SHapley Additive exPlanations) to interpret the team's trained inflation forecasting model.

The implementation uses the existing XGBoost model for the 1-month-ahead inflation forecast.

## 2. Model Details

- Model: XGBoost Regressor
- Forecast horizon: 1 month
- Input features: 56
- Dataset: `Feature Engineering/model_features.csv`
- Trained model: `models/best_final_h1.pkl`
- SHAP method: TreeExplainer
- Observations explained: Latest 100 valid observations

## 3. Technologies Used

- Python
- XGBoost
- SHAP
- Pandas
- NumPy
- Matplotlib
- Joblib

## 4. Installation

Activate the project's virtual environment and install the dependencies:

```bash
python -m pip install shap xgboost pandas numpy matplotlib joblib
```

## 5. Execution

From the repository root, run:

```bash
python "Explainable AI/shap_analysis.py"
```

## 6. Generated Deliverables

| File                     | Description                       |
| ------------------------ | --------------------------------- |
| `shap_analysis.py`       | Main SHAP implementation          |
| `shap_values.csv`        | Feature contribution values       |
| `feature_importance.csv` | Mean absolute SHAP importance     |
| `SHAP_Summary.png`       | Global SHAP summary plot          |
| `SHAP_Bar.png`           | Global feature importance plot    |
| `SHAP_Waterfall.png`     | Individual prediction explanation |
| `M3_Report.md`           | Analysis report                   |

## 7. Initial Results

The SHAP analysis successfully calculated contributions for 100 observations and 56 input features.

Top influential features included:

1. inflation_yoy
2. base_effect_next
3. inflation_yoy_rollmean3
4. inflation_mom_rollmean6
5. oil_mom

The latest explained observation was September 2026, with a one-month-ahead model prediction of approximately 4.0582.

## 8. Interpretation

- Positive SHAP values increase the model prediction relative to its expected value.
- Negative SHAP values decrease the model prediction.
- Mean absolute SHAP values measure average feature contribution magnitude.
- SHAP explains model behaviour; it does not establish causal relationships.

## 9. Notes

The analysis uses the existing trained model and its original 56 input features. It does not train a new forecasting model.

The explanations are based on the final refitted model and the selected observations. They should not be interpreted as independent test-set performance measurements.


## 10. Inflation Risk Detection

The risk detection module classifies future inflation forecasts into three risk levels and generates alerts.

### Risk Classification

The following project-defined thresholds are used:

| Forecasted Inflation | Risk Level |
|---|---|
| Below 2% | Low |
| 2% to 4% (inclusive) | Medium |
| Above 4% | High |

These thresholds are configurable project assumptions, not official economic risk classifications.

### Implementation

- Python file: `src/risk_detection.py`
- Input: `reports/future_forecast.csv`
- Output: `reports/inflation_risk_report.csv`

### Execution

Run from the repository root:

```bash
python src/risk_detection.py
```

### Generated Report

The report contains:

- Forecast generation date
- Target month
- Forecast horizon
- Forecasting model
- Predicted inflation rate
- Risk classification
- Risk alert message

### Current Results

| Forecast Horizon | Forecast | Risk |
|---|---:|---|
| 1 month | 4.11% | High |
| 3 months | 3.58% | Medium |
| 6 months | 3.67% | Medium |
| 12 months | 3.32% | Medium |

The current report identifies one High-risk forecast and three Medium-risk forecasts.
