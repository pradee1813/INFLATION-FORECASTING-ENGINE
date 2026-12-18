from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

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




from backend.forecast_service import get_baseline_forecasts

@app.get("/forecast/baseline")
def baseline_forecast():
    return get_baseline_forecasts()


