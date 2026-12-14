
import os
from pathlib import Path

import pandas as pd
from dotenv import load_dotenv
from fredapi import Fred

# ---------------------------------------
# 1. Load FRED API key
# ---------------------------------------

# Project root directory
PROJECT_ROOT = Path(__file__).resolve().parent.parent

load_dotenv(PROJECT_ROOT / ".env")

api_key = os.getenv("FRED_API_KEY")

if not api_key:
    raise ValueError("FRED_API_KEY not found in .env file.")

# Connect to FRED
fred = Fred(api_key=api_key)

# ---------------------------------------
# 2. Define the 10 economic indicators
# ---------------------------------------

series = {
    "CPI": "CPIAUCSL",
    "FEDFUNDS": "FEDFUNDS",
    "UNRATE": "UNRATE",
    "WTI": "WTISPLC",
    "CORE_CPI": "CPILFESL",
    "PPI": "PPIACO",
    "M2": "M2SL",
    "AHETPI": "AHETPI",
    "INDPRO": "INDPRO",
    "GS10": "GS10"
}

# ---------------------------------------
# 3. Download historical data
# ---------------------------------------

start_date = "1980-01-01"

data = {}

for column_name, series_id in series.items():

    print(f"Downloading {column_name} ({series_id})...")

    values = fred.get_series(
        series_id,
        observation_start=start_date
    )

    # Convert dates into monthly periods
    values.index = pd.to_datetime(values.index).to_period("M")

    # Store the downloaded series
    data[column_name] = values

# ---------------------------------------
# 4. Combine all indicators
# ---------------------------------------

df = pd.concat(data, axis=1)

# Sort dates chronologically
df = df.sort_index()

# Ensure a continuous monthly index
monthly_index = pd.period_range(
    start=start_date,
    end=df.index.max(),
    freq="M"
)

df = df.reindex(monthly_index)

# Convert monthly periods to month-start dates
df.index = df.index.to_timestamp()

df.index.name = "DATE"

# ---------------------------------------
# 5. Save the dataset
# ---------------------------------------

output_folder = PROJECT_ROOT / "data" / "raw"
output_folder.mkdir(parents=True, exist_ok=True)

output_file = output_folder / "fred_monthly.csv"

df.to_csv(output_file)

# ---------------------------------------
# 6. Display download summary
# ---------------------------------------

print("\nDownload completed successfully!")

print("\nDataset shape:", df.shape)

print("\nFirst 5 rows:")
print(df.head())

print("\nLast 5 rows:")
print(df.tail())

print("\nMissing values:")
print(df.isnull().sum())

print("\nSaved file:")
print(output_file)
