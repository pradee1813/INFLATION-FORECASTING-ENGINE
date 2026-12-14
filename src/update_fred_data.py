import os
import shutil
from pathlib import Path
from datetime import datetime

import pandas as pd
from dotenv import load_dotenv
from fredapi import Fred

# 1. Find the project folder
PROJECT_ROOT = Path(__file__).resolve().parent.parent

# 2. Load the FRED API key
load_dotenv(PROJECT_ROOT / ".env")
api_key = os.getenv("FRED_API_KEY")

if not api_key:
    raise ValueError("FRED_API_KEY not found. Check your .env file.")

fred = Fred(api_key=api_key)

# 3. Define the FRED indicators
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

# 4. Locate the existing dataset
data_file = PROJECT_ROOT / "data" / "raw" / "fred_monthly.csv"

if data_file.exists():
    existing_df = pd.read_csv(data_file, parse_dates=["DATE"])
    existing_df["DATE"] = pd.to_datetime(existing_df["DATE"])
    existing_df = existing_df.set_index("DATE")

    existing_df.index = existing_df.index.to_period("M")

    # Download the latest 3 months again to capture revisions
    start_date = (
        existing_df.index.max() - 2
    ).to_timestamp().strftime("%Y-%m-%d")

    print("Existing dataset found.")
    print("Updating data from:", start_date)

else:
    existing_df = pd.DataFrame()
    start_date = "1980-01-01"
    print("No existing dataset found. Downloading full history.")

# 5. Download recent observations
new_data = {}

for column_name, series_id in series.items():
    print(f"Updating {column_name} ({series_id})...")

    values = fred.get_series(
        series_id,
        observation_start=start_date
    )

    values.index = pd.to_datetime(values.index).to_period("M")
    new_data[column_name] = values

new_df = pd.concat(new_data, axis=1)

# 6. Merge new observations with existing data
# New non-missing FRED values take priority.
# Existing values are retained where FRED returns missing values.
updated_df = new_df.combine_first(existing_df)

# Ensure the dataset has a continuous monthly index
monthly_index = pd.period_range(
    start=updated_df.index.min(),
    end=updated_df.index.max(),
    freq="M"
)

updated_df = updated_df.reindex(monthly_index)
updated_df.index = updated_df.index.to_timestamp()
updated_df.index.name = "DATE"

# 7. Create a backup before replacing the original CSV
if data_file.exists():
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_file = data_file.with_name(
        f"fred_monthly_backup_{timestamp}.csv"
    )
    shutil.copy2(data_file, backup_file)
    print("\nBackup created:", backup_file)

# 8. Save the updated dataset
updated_df.to_csv(data_file)

# 9. Display update results
print("\nFRED DATA UPDATE COMPLETED!")
print("Dataset shape:", updated_df.shape)
print("First month:", updated_df.index.min())
print("Latest month:", updated_df.index.max())

print("\nMissing values:")
print(updated_df.isnull().sum())

print("\nUpdated file:", data_file)