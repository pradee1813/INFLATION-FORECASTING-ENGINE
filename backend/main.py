from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.forecast_service import get_baseline_forecasts
from backend.scenario_service import get_scenario_forecasts
from backend.explainability_service import get_model_explanation
from backend.risk_service import get_risk_analysis
from backend.model_performance_service import get_model_performance
from backend.dashboard_chart_service import (
    get_dashboard_chart_data,
    get_economic_indicators_data
)
from backend.overview_service import get_economic_overview
from pydantic import BaseModel, Field

from backend.auth_service import (
    register_user,
    authenticate_user
)
from fastapi import FastAPI, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from backend.auth_service import get_current_user


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: str
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: str
    password: str

app = FastAPI(
    title="Inflation Forecasting Engine API",
    description="Backend API for inflation forecasting and scenario simulation",
    version="1.0.0"
)

security = HTTPBearer()

def verify_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return get_current_user(credentials.credentials)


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


@app.get("/forecast/baseline", dependencies=[Depends(verify_user)])
def baseline_forecast():
    return get_baseline_forecasts()


@app.post("/scenario/simulate", dependencies=[Depends(verify_user)])
def simulate_scenario(scenario: dict):
    return get_scenario_forecasts(scenario)

@app.get("/explainability/{horizon}", dependencies=[Depends(verify_user)])
def explainability(horizon: int):
    return get_model_explanation(horizon)


@app.get("/risk/analysis", dependencies=[Depends(verify_user)])
def risk_analysis():
    return get_risk_analysis()


@app.get("/model-performance", dependencies=[Depends(verify_user)])
def model_performance():
    return get_model_performance()

@app.get("/dashboard/charts", dependencies=[Depends(verify_user)])
def dashboard_charts():
    return get_dashboard_chart_data()

@app.get("/dashboard/economic-indicators", dependencies=[Depends(verify_user)])
def dashboard_economic_indicators():
    return get_economic_indicators_data()

@app.get("/dashboard/overview", dependencies=[Depends(verify_user)])
def dashboard_overview(start_year: int = 2016, end_year: int = 2026):
    return get_economic_overview(start_year, end_year)

# USER REGISTRATION
@app.post("/auth/register")
def register(request: RegisterRequest):
    return register_user(
        request.full_name,
        request.email,
        request.password
    )


# USER LOGIN
@app.post("/auth/login")
def login(request: LoginRequest):
    return authenticate_user(
        request.email,
        request.password
    )