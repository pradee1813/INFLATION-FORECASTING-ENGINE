# Feature Dictionary - Inflation Forecasting Engine

- Rows: 538 (Jan 1982 to Oct 2026)
- Features: 58 | Targets: 3 (target_h3, target_h6, target_h12)
- Each row t is a forecast origin. Features use data up to and including t; targets are inflation YoY at t+3, t+6 and t+12.
- Inflation in month t is published in month t+1; treat month t as known at the forecast origin.
- Index and dollar series are used as YoY % growth because their levels trend upward.

| Feature | Group | Formula | Source column | Notes |
|---|---|---|---|---|
| `inflation_yoy` | Inflation | (CPI_t / CPI_t-12 - 1) x 100 | cpi | Headline inflation at the forecast month; also the target variable |
| `inflation_mom` | Inflation | (CPI_t / CPI_t-1 - 1) x 100 | cpi |  |
| `core_inflation_yoy` | Inflation | (CoreCPI_t / CoreCPI_t-12 - 1) x 100 | core_cpi | Underlying inflation without food and energy |
| `inflation_yoy_lag1` | Inflation lags | inflation_yoy at t-1 | cpi | Lag chosen from ACF/PACF analysis |
| `inflation_yoy_lag2` | Inflation lags | inflation_yoy at t-2 | cpi | Lag chosen from ACF/PACF analysis |
| `inflation_yoy_lag3` | Inflation lags | inflation_yoy at t-3 | cpi | Lag chosen from ACF/PACF analysis |
| `inflation_yoy_lag6` | Inflation lags | inflation_yoy at t-6 | cpi | Lag chosen from ACF/PACF analysis |
| `inflation_yoy_lag12` | Inflation lags | inflation_yoy at t-12 | cpi | Lag chosen from ACF/PACF analysis |
| `inflation_mom_lag1` | Inflation lags | inflation_mom at t-1 | cpi |  |
| `inflation_mom_lag2` | Inflation lags | inflation_mom at t-2 | cpi |  |
| `inflation_mom_lag3` | Inflation lags | inflation_mom at t-3 | cpi |  |
| `core_inflation_yoy_lag3` | Inflation lags | core_inflation_yoy at t-3 | core_cpi |  |
| `core_inflation_yoy_lag6` | Inflation lags | core_inflation_yoy at t-6 | core_cpi |  |
| `core_inflation_yoy_lag12` | Inflation lags | core_inflation_yoy at t-12 | core_cpi |  |
| `base_effect_h3` | Base effect | sum of inflation_mom over t-11 ... t-9 | cpi | Monthly inflation that drops out of the YoY window by t+3 |
| `base_effect_h6` | Base effect | sum of inflation_mom over t-11 ... t-6 | cpi | Monthly inflation that drops out of the YoY window by t+6 |
| `base_effect_next` | Base effect | inflation_mom at t-11 | cpi | Month that drops out of the YoY window next month (lag-12 pattern in ACF) |
| `inflation_yoy_rollmean3` | Rolling statistics | mean of inflation_yoy over t-2 ... t | cpi | Smoothed recent level |
| `inflation_yoy_rollstd3` | Rolling statistics | std of inflation_yoy over t-2 ... t | cpi | Volatility / regime indicator |
| `inflation_yoy_rollmean6` | Rolling statistics | mean of inflation_yoy over t-5 ... t | cpi | Smoothed recent level |
| `inflation_yoy_rollstd6` | Rolling statistics | std of inflation_yoy over t-5 ... t | cpi | Volatility / regime indicator |
| `inflation_yoy_rollmean12` | Rolling statistics | mean of inflation_yoy over t-11 ... t | cpi | Smoothed recent level |
| `inflation_yoy_rollstd12` | Rolling statistics | std of inflation_yoy over t-11 ... t | cpi | Volatility / regime indicator |
| `inflation_mom_rollmean3` | Rolling statistics | mean of inflation_mom over t-2 ... t | cpi | Recent momentum |
| `inflation_mom_rollmean6` | Rolling statistics | mean of inflation_mom over t-5 ... t | cpi | Recent momentum |
| `oil_yoy` | Economic growth | YoY % change of oil_price | oil_price |  |
| `oil_yoy_lag3` | Economic growth | YoY % change of oil_price at t-3 | oil_price |  |
| `oil_yoy_lag6` | Economic growth | YoY % change of oil_price at t-6 | oil_price |  |
| `oil_yoy_lag12` | Economic growth | YoY % change of oil_price at t-12 | oil_price |  |
| `ppi_yoy` | Economic growth | YoY % change of ppi | ppi |  |
| `ppi_yoy_lag3` | Economic growth | YoY % change of ppi at t-3 | ppi |  |
| `ppi_yoy_lag6` | Economic growth | YoY % change of ppi at t-6 | ppi |  |
| `ppi_yoy_lag12` | Economic growth | YoY % change of ppi at t-12 | ppi |  |
| `m2_yoy` | Economic growth | YoY % change of m2 | m2 |  |
| `m2_yoy_lag3` | Economic growth | YoY % change of m2 at t-3 | m2 |  |
| `m2_yoy_lag6` | Economic growth | YoY % change of m2 at t-6 | m2 |  |
| `m2_yoy_lag12` | Economic growth | YoY % change of m2 at t-12 | m2 |  |
| `wages_yoy` | Economic growth | YoY % change of hourly_earnings | hourly_earnings |  |
| `wages_yoy_lag3` | Economic growth | YoY % change of hourly_earnings at t-3 | hourly_earnings |  |
| `wages_yoy_lag6` | Economic growth | YoY % change of hourly_earnings at t-6 | hourly_earnings |  |
| `wages_yoy_lag12` | Economic growth | YoY % change of hourly_earnings at t-12 | hourly_earnings |  |
| `indpro_yoy` | Economic growth | YoY % change of industrial_prod | industrial_prod |  |
| `indpro_yoy_lag3` | Economic growth | YoY % change of industrial_prod at t-3 | industrial_prod |  |
| `indpro_yoy_lag6` | Economic growth | YoY % change of industrial_prod at t-6 | industrial_prod |  |
| `indpro_yoy_lag12` | Economic growth | YoY % change of industrial_prod at t-12 | industrial_prod |  |
| `oil_mom` | Economic growth | MoM % change of oil_price | oil_price | Fast energy shock signal |
| `fed_funds` | Rates & labour | fed_funds at t (level, %) | fed_funds |  |
| `fed_funds_chg12` | Rates & labour | fed_funds_t - fed_funds_t-12 (percentage points) | fed_funds |  |
| `unemployment` | Rates & labour | unemployment at t (level, %) | unemployment |  |
| `unemployment_chg12` | Rates & labour | unemployment_t - unemployment_t-12 (percentage points) | unemployment |  |
| `treasury_10y` | Rates & labour | treasury_10y at t (level, %) | treasury_10y |  |
| `treasury_10y_chg12` | Rates & labour | treasury_10y_t - treasury_10y_t-12 (percentage points) | treasury_10y |  |
| `fed_funds_lag6` | Rates & labour | fed_funds at t-6 | fed_funds | Monetary policy acts with a long lag |
| `fed_funds_lag12` | Rates & labour | fed_funds at t-12 | fed_funds | Monetary policy acts with a long lag |
| `term_spread` | Rates & labour | treasury_10y - fed_funds | treasury_10y, fed_funds | Yield-curve slope; signals the economic outlook |
| `real_fed_funds` | Rates & labour | fed_funds - inflation_yoy | fed_funds, cpi | How tight monetary policy is after inflation |
| `month` | Calendar | calendar month (1-12) of t | date | Optional. Seasonal strength 0.00 in time-series analysis; not recommended for modelling |
| `quarter` | Calendar | calendar quarter (1-4) of t | date | Optional. Seasonal strength 0.00 in time-series analysis; not recommended for modelling |
| `target_h3` | Target | inflation_yoy at t+3 | cpi | What the 3-month model predicts. Empty for the last 3 rows (future not known yet); use those rows for the live forecast |
| `target_h6` | Target | inflation_yoy at t+6 | cpi | What the 6-month model predicts. Empty for the last 6 rows (future not known yet); use those rows for the live forecast |
| `target_h12` | Target | inflation_yoy at t+12 | cpi | What the 12-month model predicts. Empty for the last 12 rows (future not known yet); use those rows for the live forecast |
| `is_imputed` | Metadata | True if any input value in month t was imputed | Member 2 *_imputed flags | Not a model feature; for reference only |
