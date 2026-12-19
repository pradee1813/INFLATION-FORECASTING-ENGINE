import { useEffect, useState } from 'react'
import Dashboard from './Dashboard'
import '../styles/Dashboard.css'
import '../styles/RiskAnalysis.css'

function CircularGauge({ value, label, color }) {
  const safeValue = Math.min(
    100,
    Math.max(0, Number(value) || 0)
  )

  return (
    <div className="risk-gauge-wrapper">
      <div
        className="risk-gauge"
        style={{
          background: `conic-gradient(
            ${color} ${safeValue * 3.6}deg,
            #1b3048 ${safeValue * 3.6}deg
          )`
        }}
      >
        <div className="risk-gauge-inner">
          <span className="risk-gauge-value">
            {safeValue.toFixed(1)}%
          </span>

          <span className="risk-gauge-label">
            {label}
          </span>
        </div>
      </div>
    </div>
  )
}

function RiskAnalysis() {
  const [riskData, setRiskData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchRiskAnalysis = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
  'http://127.0.0.1:8000/risk/analysis',
  {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('access_token')}`
    }
  }
)

        if (!response.ok) {
          throw new Error('Failed to fetch risk analysis data.')
        }

        const data = await response.json()
        setRiskData(data)
      } catch (err) {
        setError(err.message || 'Unable to load risk analysis.')
      } finally {
        setLoading(false)
      }
    }

    fetchRiskAnalysis()
  }, [])

  if (loading) {
    return (
      <div className="risk-page">
        <Dashboard />
        <main className="risk-main">
          <div className="risk-message">
            Loading risk analysis data...
          </div>
        </main>
      </div>
    )
  }

  if (error) {
    return (
      <div className="risk-page">
        <Dashboard />
        <main className="risk-main">
          <div className="risk-message risk-error">
            <h3>Unable to Load Risk Analysis</h3>
            <p>{error}</p>
            <p>
              Please check whether the FastAPI backend is running.
            </p>
          </div>
        </main>
      </div>
    )
  }

  const riskClass = riskData.risk_level.toLowerCase()

  return (
    <div className="dashboard-layout risk-page">

      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <div className="brand-icon">IF</div>
          <span>Inflation Engine</span>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          <a href="/dashboard" className="sidebar-link">
            Dashboard
          </a>

          <a href="/forecast" className="sidebar-link">
            Forecast Analysis
          </a>

          <a href="/scenario" className="sidebar-link">
            Scenario Simulator
          </a>

          <a href="/explainable-ai" className="sidebar-link">
            Explainable AI
          </a>

          <a
            href="/risk-analysis"
            className="sidebar-link active"
          >
            Risk Analysis
          </a>
        </nav>

        <div className="sidebar-bottom">
          <p>US Inflation Forecasting Engine</p>
          <span>Analytics Platform</span>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main risk-main">

        {/* Header */}
        <header className="risk-header">
          <div>
            <div className="risk-eyebrow">
              ECONOMIC INTELLIGENCE
            </div>

            <h1 className="risk-title">
              Inflation Risk Analysis
            </h1>

            <p className="risk-description">
              Monitor historical inflation pressure and key
              economic indicators.
            </p>
          </div>

          <div className="risk-date">
            Feature Date: {riskData.feature_date}
          </div>
        </header>

        {/* Summary Cards */}
<section className="risk-summary-grid">

  {/* Overall Risk Level */}
  <div className="risk-card">
    <div className="risk-card-label">
      Overall Risk Level
    </div>

    <div>
      <span className={`risk-level ${riskClass}`}>
        {riskData.risk_level}
      </span>
    </div>

    <div className="risk-card-subtitle">
      Historical inflation pressure classification
    </div>
  </div>

  {/* Composite Pressure Score Gauge */}
  <div className="risk-card">
    <div className="risk-card-label">
      Composite Pressure Score
    </div>

    <CircularGauge
      value={riskData.composite_pressure_score}
      label="Pressure Score"
      color="#38bdf8"
    />

    <div className="risk-card-subtitle">
      Equal-weighted indicator score out of 100
    </div>
  </div>

  {/* Historical Percentile Gauge */}
  <div className="risk-card">
    <div className="risk-card-label">
      Historical Score Percentile
    </div>

    <CircularGauge
      value={riskData.historical_score_percentile}
      label="Historical Rank"
      color="#a78bfa"
    />

    <div className="risk-card-subtitle">
      Compared with historical observations
    </div>
  </div>

</section>

        {/* Pressure Indicators */}
        <section className="risk-section">

          <h2 className="risk-section-title">
            Inflation Pressure Indicators
          </h2>

          <p className="risk-section-description">
            Historical percentile ranks of the six indicators
            used in the composite pressure score.
          </p>

          {riskData.pressure_indicators.map((indicator) => {
  const percentile = Math.min(
    100,
    Math.max(0, indicator.historical_percentile)
  )

  const indicatorColor = '#38bdf8'
  return (
    <div
      className="risk-indicator"
      key={indicator.feature}
    >
      <div className="risk-indicator-top">

        <span className="risk-indicator-name">
          {indicator.name}
        </span>

        <span className="risk-indicator-value">
          {indicator.current_value.toFixed(2)}
          {' | '}
          {percentile.toFixed(2)}%
        </span>

      </div>

      <div className="risk-progress-track">
        <div
  className="risk-progress-fill"
  style={{
    width: `${percentile}%`,
    background: 'linear-gradient(90deg, #0284c7, #38bdf8)'
  }}
/>
      </div>

      <span
        className="risk-indicator-status"
        style={{ color: indicatorColor }}
      >
        Status: {indicator.status}
      </span>

    </div>
  )
})}

        </section>

        {/* Economic Context */}
        <section className="risk-section">

          <h2 className="risk-section-title">
            Economic Context Indicators
          </h2>

          <p className="risk-section-description">
            Additional indicators providing context about
            the broader economic environment.
          </p>

          <div className="risk-context-grid">

            {riskData.context_indicators.map((indicator) => (
              <div
                className="risk-context-item"
                key={indicator.feature}
              >
                <div className="risk-context-name">
                  {indicator.name}
                </div>

                <div className="risk-context-value">
                  {indicator.current_value.toFixed(2)}
                </div>

                <div className="risk-context-percentile">
                  Historical Percentile:{' '}
                  {indicator.historical_percentile.toFixed(2)}%
                </div>
              </div>
            ))}

          </div>

        </section>

        {/* Forecasts */}
        <section className="risk-section">

          <h2 className="risk-section-title">
            Baseline Inflation Forecasts
          </h2>

          <p className="risk-section-description">
            Existing model forecasts from the forecasting engine.
          </p>

          <div className="risk-forecast-grid">

            {riskData.forecasts.map((forecast) => (
              <div
                className="risk-forecast-item"
                key={forecast.horizon}
              >
                <div className="risk-forecast-horizon">
                  {forecast.horizon}-Month Forecast
                </div>

                <div className="risk-forecast-value">
                  {forecast.inflation_forecast.toFixed(2)}%
                </div>

                <div className="risk-forecast-model">
                  Model: {forecast.model}
                </div>
              </div>
            ))}

          </div>

        </section>

        {/* Methodology */}
        <section className="risk-section">

          <h2 className="risk-section-title">
            Risk Assessment Methodology
          </h2>

          <div className="risk-methodology">

            <p>
              <strong>Scoring Method:</strong>{' '}
              {riskData.methodology.score_method}
            </p>

            <p>
              <strong>Indicators Used:</strong>{' '}
              {riskData.methodology.indicator_count}
            </p>

            <p>
              <strong>Risk Classification:</strong>{' '}
              {riskData.methodology.risk_classification}
            </p>

            <p>
              <strong>Interpretation:</strong>{' '}
              {riskData.methodology.interpretation}
            </p>

            <p>
              This is an exploratory historical pressure indicator,
              not an official economic risk rating or a probability
              of future inflation.
            </p>

          </div>

        </section>

      </main>
    </div>
  )
}

export default RiskAnalysis