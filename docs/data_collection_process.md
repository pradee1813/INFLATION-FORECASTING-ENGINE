# FRED Data Collection and Update Process

## 1. Project Overview

This project collects monthly U.S. economic indicators from the Federal Reserve Economic Data (FRED) database.

- **Source:** FRED
- **Frequency:** Monthly
- **Start date:** January 1980
- **Latest available observation in the current dataset:** November 2026
- **Number of indicators:** 10

## 2. Indicators Collected

| Column | FRED Series ID |
|---|---|
| CPI | CPIAUCSL |
| FEDFUNDS | FEDFUNDS |
| UNRATE | UNRATE |
| WTI | WTISPLC |
| CORE_CPI | CPILFESL |
| PPI | PPIACO |
| M2 | M2SL |
| AHETPI | AHETPI |
| INDPRO | INDPRO |
| GS10 | GS10 |

## 3. Data Storage

The downloaded dataset is stored at:

`data/raw/fred_monthly.csv`

The update script creates a backup before replacing the existing dataset.

## 4. Initial Data Download

Run the following command from the project root:

```powershell
python src/download_fred_data.py
```

This downloads the historical data from FRED.

## 5. Updating Existing Data

Run:

```powershell
python src/update_fred_data.py
```

The update script:
- Reads the existing dataset.
- Retrieves newer observations from FRED.
- Updates the existing data.
- Creates a timestamped backup.
- Saves the updated CSV file.

**Note:** The update currently runs when the command is executed manually. Scheduled automatic execution has not yet been configured.

## 6. API Key Security

The FRED API key is stored in the `.env` file.

The `.env` file must not be uploaded to GitHub or shared publicly.

## 7. Data Validation

After downloading or updating, run:

```powershell
python src/validate_data.py
```

The validation checks:
- Dataset dimensions and columns.
- Data types.
- Date range and chronological order.
- Duplicate dates and records.
- Missing values.
- Continuous monthly frequency.

## 8. Missing Value Handling

Missing observations are preserved as `NaN` in the raw dataset.

They must not be replaced with zero or interpolated during data collection.

Missing values will be investigated and handled during the data cleaning and preprocessing stage.

## 9. Current Data Collection Status

- [x] FRED API connection tested.
- [x] Ten economic indicators downloaded.
- [x] Historical dataset saved.
- [x] Incremental update script executed successfully.
- [x] Backup creation verified.
- [x] Updated dataset validated.
- [ ] Scheduled automatic execution configured and tested.
