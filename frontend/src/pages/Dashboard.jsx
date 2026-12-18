
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/Dashboard.css'

function Dashboard() {
  const [forecastData, setForecastData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('http://127.0.0.1:8000/forecast/baseline')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load forecast data')
        }
        return response.json()
      })
      .then((data) => {
        setForecastData(data)
        setLoading(false)
      })
      .catch(() => {
        setError('Backend connection failed. Please check the API server.')
        setLoading(false)
      })
  }, [])

  return (
    <div className="dashboard-layout">

      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">
          <span className="brand-icon">I</span>
          <span>INFLATION ENGINE</span>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="sidebar-link active">▦ Dashboard</Link>
          <Link to="/forecast" className="sidebar-link">↗ Forecast Analysis</Link>
          <Link to="/scenario" className="sidebar-link">◈ Scenario Simulator</Link>
          <Link to="/explainable-ai" className="sidebar-link">✧ Explainable AI</Link>
          <Link to="/risk-analysis" className="sidebar-link">⌁ Risk Analysis</Link>
        </nav>

        <div className="sidebar-bottom">
          <Link to="/" className="sidebar-link">← Back to Website</Link>
          <Link to="/login" className="sidebar-link">↪ Sign Out</Link>
        </div>
      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <span className="dashboard-eyebrow">ECONOMIC INTELLIGENCE PLATFORM</span>
            <h1>Dashboard</h1>
            <p>Monitor inflation trends and forecasting insights.</p>
          </div>
          <div className="dashboard-status">
            <span className="status-dot"></span>
            Forecast Platform
          </div>
        </header>

        <section className="dashboard-welcome">
          <div>
            <span>WELCOME TO YOUR WORKSPACE</span>
            <h2>Inflation Intelligence Overview</h2>
            <p>Explore model predictions and economic indicators.</p>
          </div>
          <div className="welcome-symbol">I</div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">MODEL OUTPUT</span>
              <h2>Baseline Forecasts</h2>
            </div>
            <span className="data-source">FastAPI Backend</span>
          </div>

          {loading && <p className="api-message">Loading forecast data...</p>}

          {error && <p className="api-error">{error}</p>}

          {forecastData && (
            <>
              <p className="feature-date">
                Feature date: {forecastData.feature_date}
              </p>

              <div className="dashboard-kpi-grid">
                {forecastData.forecasts.map((forecast) => (
                  <article className="dashboard-kpi" key={forecast.horizon}>
                    <span className="kpi-label">
                      {forecast.horizon}-MONTH FORECAST
                    </span>
                    <strong>
                      {Number(forecast.inflation_forecast).toFixed(4)}
                      <span>%</span>
                    </strong>
                    <p>{forecast.model}</p>
                    <span className="kpi-horizon">
                      Horizon: {forecast.horizon} month(s)
                    </span>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">PLATFORM MODULES</span>
              <h2>Explore Intelligence Tools</h2>
            </div>
          </div>

          <div className="dashboard-module-grid">
            <article className="dashboard-module">
              <span>↗</span>
              <h3>Forecast Analysis</h3>
              <p>Explore predictions across different time horizons.</p>
            </article>

            <article className="dashboard-module">
              <span>◈</span>
              <h3>Scenario Simulator</h3>
              <p>Study possible inflation outcomes under changing assumptions.</p>
            </article>

            <article className="dashboard-module">
              <span>✧</span>
              <h3>Explainable AI</h3>
              <p>Understand the factors influencing model predictions.</p>
            </article>

            <article className="dashboard-module">
              <span>⌁</span>
              <h3>Risk Analysis</h3>
              <p>Explore inflation risk signals and model assessments.</p>
            </article>
          </div>
        </section>

        <footer className="dashboard-footer">
          Inflation Forecasting Engine · Economic Intelligence Platform
        </footer>

      </main>
    </div>
  )
}

export default Dashboard
