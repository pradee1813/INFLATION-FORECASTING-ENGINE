from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.forecast_service import get_baseline_forecasts
from backend.scenario_service import get_scenario_forecasts


app = FastAPI(
    title="Inflation Forecasting Engine API",
    description="Backend API for inflation forecasting and scenario simulation",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Inflation Forecasting Engine API is running",
        "status": "success"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/forecast/baseline")
def baseline_forecast():
    return get_baseline_forecasts()


@app.post("/scenario/simulate")
def simulate_scenario(scenario: dict):
    return get_scenario_forecasts(scenario)