
import os
from dotenv import load_dotenv
from fredapi import Fred

# Load API key from .env
load_dotenv()

api_key = os.getenv("FRED_API_KEY")

if not api_key:
    raise ValueError("FRED_API_KEY not found. Check your .env file.")

# Connect to FRED
fred = Fred(api_key=api_key)

# Download CPI data
cpi = fred.get_series(
    "CPIAUCSL",
    observation_start="1980-01-01"
)

print("FRED API connection successful!")
print("\nFirst 5 observations:")
print(cpi.head())

print("\nLatest 5 observations:")
print(cpi.tail())

print("\nTotal observations:", len(cpi))
