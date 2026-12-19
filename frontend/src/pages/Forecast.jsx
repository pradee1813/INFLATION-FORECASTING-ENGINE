
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/Forecast.css'

function Forecast() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('http://127.0.0.1:8000/forecast/baseline', {
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem('access_token')}`
  }
})
      .then((response) => {
        if (!response.ok) throw new Error('API request failed')
        return response.json()
      })
      .then((result) => {
        setData(result)
        setLoading(false)
      })
      .catch(() => {
        setError('Unable to connect to forecasting backend.')
        setLoading(false)
      })
  }, [])

  return (
    <div className="forecast-page">
      <aside className="forecast-sidebar">
        <Link to="/" className="forecast-brand">
          <span className="brand-icon">I</span>
          INFLATION ENGINE
        </Link>

        <p className="forecast-nav-label">WORKSPACE</p>

        <nav>
          <Link to="/dashboard">▦ Dashboard</Link>
          <Link to="/forecast" className="selected">↗ Forecast Analysis</Link>
          <Link to="/scenario">◈ Scenario Simulator</Link>
          <Link to="/explainable-ai">✧ Explainable AI</Link>
          <Link to="/risk-analysis">⌁ Risk Analysis</Link>
        </nav>

        <Link to="/" className="forecast-back">← Back to Website</Link>
      </aside>

      <main className="forecast-main">
        <header className="forecast-header">
          <div>
            <span className="forecast-kicker">ECONOMIC INTELLIGENCE</span>
            <h1>Forecast Analysis</h1>
            <p>Explore model-generated US inflation predictions.</p>
          </div>
          <Link to="/dashboard" className="forecast-dashboard-link">
            Dashboard →
          </Link>
        </header>

        <section className="forecast-intro">
          <span>MODEL INSIGHTS</span>
          <h2>Inflation Forecast Overview</h2>
          <p>
            Review baseline predictions generated using trained
            machine learning models.
          </p>
        </section>

        <section className="forecast-results">
          <div className="forecast-section-heading">
            <div>
              <span className="forecast-kicker">BASELINE PREDICTIONS</span>
              <h2>Forecast Results</h2>
            </div>
            <span className="forecast-api-tag">FastAPI Connected</span>
          </div>

          {loading && <p className="forecast-message">Loading model predictions...</p>}

          {error && <p className="forecast-error">{error}</p>}

          {data && (
            <>
              <p className="forecast-date">
                Feature dataset date: <strong>{data.feature_date}</strong>
              </p>

              <div className="forecast-cards">
                {data.forecasts.map((item) => (
                  <article className="forecast-card" key={item.horizon}>
                    <span className="forecast-card-label">
                      {item.horizon}-MONTH HORIZON
                    </span>
                    <strong className="forecast-value">
                      {Number(item.inflation_forecast).toFixed(4)}%
                    </strong>
                    <div className="forecast-card-divider"></div>
                    <div className="forecast-model-row">
                      <span>Forecast Model</span>
                      <strong>{item.model}</strong>
                    </div>
                    <div className="forecast-model-row">
                      <span>Horizon</span>
                      <strong>{item.horizon} month(s)</strong>
                    </div>
                    <span className="forecast-live-label">
                      Backend model output
                    </span>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="forecast-note">
          <span>IMPORTANT MODEL INFORMATION</span>
          <p>
            The current baseline API provides 1-month and 3-month
            predictions. Longer forecast horizons will be added after
            their model outputs are integrated into the backend.
          </p>
        </section>

        <footer className="forecast-footer">
          Inflation Forecasting Engine · Forecast Intelligence
        </footer>
      </main>
    </div>
  )
}

export default Forecast
