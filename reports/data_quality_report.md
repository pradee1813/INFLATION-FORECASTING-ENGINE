# Data Quality Report

## Dataset Information
- Source: Federal Reserve Economic Data (FRED)
- Start date: January 1980
- End date: November 2026
- Total observations: 563
- Total columns: 11 (DATE + 10 indicators)

## Validation Results
- Dataset structure: Valid
- Date format: Valid
- Chronological order: Passed
- Duplicate dates: 0
- Duplicate rows: 0
- Monthly calendar continuity: Passed

## Missing Values
Six indicators contain one missing observation each:
- CPI
- UNRATE
- CORE_CPI
- PPI
- M2
- INDPRO

Missing percentage for each affected indicator: 0.18%.

## Conclusion
The downloaded dataset has a consistent monthly date index and no duplicate records. Missing observations require further investigation before preprocessing.

## Next Action
Identify the exact missing dates and decide appropriate missing-value treatment during data cleaning.