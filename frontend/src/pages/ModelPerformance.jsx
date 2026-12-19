
import { useEffect, useMemo, useState } from 'react'
import Dashboard from './Dashboard'
import '../styles/ModelPerformance.css'

const API_URL = 'http://127.0.0.1:8000/model-performance'

const formatModel = (name = '') =>
  name.replaceAll('_', ' ').replace(/\b\w/g, char => char.toUpperCase())

function MetricCard({ label, value, description }) {
  return (
    <div className="mp-metric-card">
      <span className="mp-metric-label">{label}</span>
      <strong>{value}</strong>
      <span className="mp-metric-description">{description}</span>
    </div>
  )
}

function ModelPerformance() {
  const [performance, setPerformance] = useState(null)
  const [selectedHorizon, setSelectedHorizon] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        const response = await fetch(API_URL, {
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem('access_token')}`
  }
})

        if (!response.ok) {
          throw new Error('Unable to load model performance data.')
        }

        const data = await response.json()

        if (data.status !== 'success') {
          throw new Error('Invalid performance response.')
        }

        setPerformance(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchPerformance()
  }, [])

  const selectedResult = useMemo(() => {
    return performance?.horizons?.find(
      item => item.horizon === selectedHorizon
    )
  }, [performance, selectedHorizon])

  const comparisonRows = useMemo(() => {
    return performance?.model_comparison?.filter(
      item => item.horizon === selectedHorizon
    ) || []
  }, [performance, selectedHorizon])

  if (loading) {
    return (
      <div className="mp-state">
        <Dashboard />
        <p>Loading model performance...</p>
      </div>
    )
  }

  if (error || !performance) {
    return (
      <div className="mp-state">
        <Dashboard />
        <p className="mp-error">
          {error || 'Performance data unavailable.'}
        </p>
      </div>
    )
  }

  return (
    <div className="mp-page">
      <aside className="mp-sidebar">
        <div className="mp-brand">
          <div className="mp-brand-icon">IF</div>
          <div>
            <h2>Inflation Engine</h2>
            <span>Analytics Platform</span>
          </div>
        </div>

        <div className="mp-nav-label">WORKSPACE</div>

        <nav className="mp-navigation">
          <a href="/dashboard">◫ Dashboard</a>
          <a href="/forecast">⌁ Forecast Analysis</a>
          <a href="/scenario">◇ Scenario Simulator</a>
          <a href="/explainable-ai">✧ Explainable AI</a>
          <a href="/risk-analysis">△ Risk Analysis</a>
          <a href="/model-performance" className="mp-active">
            ▥ Model Performance
          </a>
        </nav>

        <div className="mp-sidebar-bottom">
          <span className="mp-status-dot"></span>
          API Connected
        </div>
      </aside>

      <main className="mp-main">
        <header className="mp-topbar">
          <div>
            <span className="mp-breadcrumb">Analytics / Performance</span>
            <h1>Model Performance</h1>
            <p>Evaluate and compare forecasting model accuracy.</p>
          </div>

          <div className="mp-live-status">
            <span className="mp-status-dot"></span>
            Live API Data
          </div>
        </header>

        <section className="mp-overview">
          <div>
            <span className="mp-section-label">MODEL EVALUATION</span>
            <h2>Forecast accuracy overview</h2>
            <p>
              Historical out-of-sample evaluation across four forecast horizons.
            </p>
          </div>
        </section>

        <section className="mp-horizon-grid">
          {performance.horizons.map(item => (
            <button
              key={item.horizon}
              className={`mp-horizon-card ${
                selectedHorizon === item.horizon ? 'mp-selected' : ''
              }`}
              onClick={() => setSelectedHorizon(item.horizon)}
            >
              <span>{item.horizon}-Month Forecast</span>
              <strong>{formatModel(item.best_model)}</strong>
              <small>Lowest MAE: {item.best_mae.toFixed(4)}</small>
              <span className="mp-card-arrow">↗</span>
            </button>
          ))}
        </section>

        {selectedResult && (
          <>
            <section className="mp-selected-heading">
              <div>
                <span className="mp-section-label">SELECTED HORIZON</span>
                <h2>{selectedHorizon}-Month Performance</h2>
              </div>
              <span className="mp-sample-count">
                {selectedResult.samples} test samples
              </span>
            </section>

            <section className="mp-metrics-grid">
              <MetricCard
                label="BEST MODEL (BY MAE)"
                value={formatModel(selectedResult.best_model)}
                description="Lowest Mean Absolute Error"
              />
              <MetricCard
                label="MAE"
                value={selectedResult.best_mae.toFixed(4)}
                description="Mean Absolute Error"
              />
              <MetricCard
                label="RMSE"
                value={selectedResult.best_rmse.toFixed(4)}
                description="Root Mean Squared Error"
              />
              <MetricCard
                label="MAPE"
                value={`${selectedResult.best_mape.toFixed(2)}%`}
                description="Mean Absolute Percentage Error"
              />
            </section>

            <section className="mp-panel">
              <div className="mp-panel-heading">
                <div>
                  <h2>Model Comparison</h2>
                  <p>Performance of all evaluated models</p>
                </div>
                <span className="mp-unit-label">Lower MAE is better</span>
              </div>

              <div className="mp-table-wrapper">
                <table className="mp-table">
                  <thead>
                    <tr>
                      <th>MODEL</th>
                      <th>MAE</th>
                      <th>RMSE</th>
                      <th>MAPE</th>
                      <th>VS NAIVE</th>
                      <th>TEST SAMPLES</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonRows.map((row, index) => (
                      <tr key={`${row.model}-${row.horizon}`}>
                        <td>
                          <div className="mp-model-name">
                            {formatModel(row.model)}
                            {row.model === selectedResult.best_model && (
                              <span className="mp-best-tag">Best MAE</span>
                            )}
                          </div>
                        </td>
                        <td className="mp-number">
                          {row.mae.toFixed(4)}
                        </td>
                        <td className="mp-number">
                          {row.rmse.toFixed(4)}
                        </td>
                        <td className="mp-number">
                          {row.mape.toFixed(2)}%
                        </td>
                        <td>
                          <span className={
                            row.mae_vs_naive_percent >= 0
                              ? 'mp-positive'
                              : 'mp-negative'
                          }>
                            {row.mae_vs_naive_percent > 0 ? '+' : ''}
                            {row.mae_vs_naive_percent.toFixed(2)}%
                          </span>
                        </td>
                        <td>{row.test_origins}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mp-panel mp-methodology">
              <div>
                <span className="mp-section-label">METHODOLOGY</span>
                <h2>How model performance is measured</h2>
              </div>

              <div className="mp-method-grid">
                <div>
                  <strong>MAE</strong>
                  <p>Average absolute difference between actual and predicted values.</p>
                </div>
                <div>
                  <strong>RMSE</strong>
                  <p>Penalizes larger prediction errors more heavily.</p>
                </div>
                <div>
                  <strong>MAPE</strong>
                  <p>Average absolute percentage prediction error.</p>
                </div>
                <div>
                  <strong>Vs Naive</strong>
                  <p>Positive values indicate MAE reduction compared with the naive baseline.</p>
                </div>
              </div>

              <p className="mp-note">
                Best model is selected using the lowest MAE for each forecast
                horizon. Evaluation results are historical test results and
                do not guarantee future forecasting accuracy.
              </p>
            </section>
          </>
        )}

        <footer className="mp-footer">
          Inflation Forecasting Engine · Model Evaluation Dashboard
        </footer>
      </main>
    </div>
  )
}

export default ModelPerformance
