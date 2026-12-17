# M3 - Explainable AI Report

## Model Information
- Model: XGBoost Regressor
- Forecast horizon: 1 month ahead
- Number of input features: 56
- Observations explained: 100
- Latest observation date: 2026-09-01

## Latest Prediction
- Predicted inflation YoY: 4.058237
- Actual next-month inflation YoY: 3.951582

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
- SHAP_Summary.png
- SHAP_Bar.png
- SHAP_Waterfall.png
