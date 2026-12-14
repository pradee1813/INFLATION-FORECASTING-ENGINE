
import pandas as pd
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent

file_path = PROJECT_ROOT / "data" / "raw" / "fred_monthly.csv"

df = pd.read_csv(file_path, parse_dates=["DATE"])

print("MISSING VALUE DETAILS")
print("=" * 40)

# Find rows containing missing values
missing_rows = df[df.isnull().any(axis=1)]

print(missing_rows.to_string(index=False))

print("\nMISSING VALUE COUNT BY INDICATOR")
print(df.isnull().sum())

# Save missing value details
report_path = PROJECT_ROOT / "reports" / "missing_values_report.csv"

missing_rows.to_csv(report_path, index=False)

print("\nReport saved to:", report_path)