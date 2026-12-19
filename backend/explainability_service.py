
import shap
import pandas as pd

from backend.forecast_service import (
    h1_model,
    h3_model,
    FEATURE_COLUMNS,
    FEATURES_PATH,
)


def get_model_explanation(horizon: int):
    """
    Generate feature importance and SHAP explanations
    for the selected inflation forecasting model.
    """

    df = pd.read_csv(
        FEATURES_PATH,
        parse_dates=["date"]
    ).set_index("date")

    if df.empty:
        raise ValueError("Feature dataset is empty.")

    latest_date = df.index.max()

    X = df.loc[[latest_date], FEATURE_COLUMNS]

    if X.isnull().any().any():
        raise ValueError("Latest feature row contains missing values.")

    if horizon == 1:
        model = h1_model
        model_name = "XGBoost"
    elif horizon == 3:
        model = h3_model
        model_name = "Random Forest"
    else:
        raise ValueError("Unsupported forecast horizon.")

    explainer = shap.TreeExplainer(model)
    shap_values = explainer.shap_values(X)

    contributions = shap_values[0]

    feature_importance = model.feature_importances_

    features = []

    for index, feature_name in enumerate(FEATURE_COLUMNS):
        features.append({
            "feature": feature_name,
            "importance": float(feature_importance[index]),
            "shap_value": float(contributions[index]),
            "impact": (
                "positive"
                if contributions[index] > 0
                else "negative"
                if contributions[index] < 0
                else "neutral"
            )
        })

    features.sort(
        key=lambda item: abs(item["shap_value"]),
        reverse=True
    )

    return {
        "feature_date": latest_date.strftime("%Y-%m-%d"),
        "horizon": horizon,
        "model": model_name,
        "prediction": float(model.predict(X)[0]),
        "features": features
    }
