
import pandas as pd
from pathlib import Path

# ---------------------------------------
# 1. Locate the dataset
# ---------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parent.parent

file_path = PROJECT_ROOT / "data" / "raw" / "fred_monthly.csv"

# Load dataset
df = pd.read_csv(file_path, parse_dates=["DATE"])

print("=" * 50)
print("INFLATION FORECASTING ENGINE - DATA VALIDATION")
print("=" * 50)

# ---------------------------------------
# 2. Dataset dimensions
# ---------------------------------------

print("\n1. DATASET SHAPE")
print("Rows:", df.shape[0])
print("Columns:", df.shape[1])

# ---------------------------------------
# 3. Column information
# ---------------------------------------

print("\n2. COLUMN NAMES")
print(df.columns.tolist())

print("\n3. DATA TYPES")
print(df.dtypes)

# ---------------------------------------
# 4. Date validation
# ---------------------------------------

print("\n4. DATE VALIDATION")

print("First date:", df["DATE"].min())
print("Last date:", df["DATE"].max())

print("Dates sorted:", df["DATE"].is_monotonic_increasing)

print("Duplicate dates:", df["DATE"].duplicated().sum())

# ---------------------------------------
# 5. Missing value analysis
# ---------------------------------------

print("\n5. MISSING VALUES")

missing_values = df.isnull().sum()

print(missing_values)

missing_percentage = (
    df.isnull().sum() / len(df) * 100
).round(2)

print("\nMissing percentage:")
print(missing_percentage)

# ---------------------------------------
# 6. Duplicate records
# ---------------------------------------

print("\n6. DUPLICATE RECORDS")

print("Duplicate rows:", df.duplicated().sum())

# ---------------------------------------
# 7. Statistical summary
# ---------------------------------------

print("\n7. STATISTICAL SUMMARY")

print(df.describe())

# ---------------------------------------
# 8. Monthly frequency check
# ---------------------------------------

print("\n8. MONTHLY FREQUENCY CHECK")

expected_dates = pd.date_range(
    start=df["DATE"].min(),
    end=df["DATE"].max(),
    freq="MS"
)

missing_dates = expected_dates.difference(df["DATE"])

print("Expected monthly dates:", len(expected_dates))
print("Actual monthly dates:", df["DATE"].nunique())
print("Missing calendar dates:", len(missing_dates))

# ---------------------------------------
# 9. Final validation summary
# ---------------------------------------

print("\n9. FINAL VALIDATION SUMMARY")

if df["DATE"].duplicated().sum() == 0:
    print("PASS: No duplicate dates.")

else:
    print("WARNING: Duplicate dates found.")

if df["DATE"].is_monotonic_increasing:
    print("PASS: Dates are in chronological order.")

else:
    print("WARNING: Dates are not sorted.")

if len(missing_dates) == 0:
    print("PASS: Monthly calendar is continuous.")

else:
    print("WARNING: Missing calendar dates found.")

print("\nDATA VALIDATION COMPLETED")