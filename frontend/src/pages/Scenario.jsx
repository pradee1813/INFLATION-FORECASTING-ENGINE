
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/Scenario.css'

const baseline = {
  oil_yoy: 67.630153,
  ppi_yoy: 12.790158,
  m2_yoy: 5.893417,
  wages_yoy: 3.406940,
  indpro_yoy: 1.659388,
  fed_funds: 3.88,
  unemployment: 4.10,
  treasury_10y: 5.13,
}

const indicators = [
  { key: 'oil_yoy', label: 'Oil Price Growth', unit: '%', min: -50, max: 150, step: 0.1 },
  { key: 'ppi_yoy', label: 'Producer Price Index Growth', unit: '%', min: -10, max: 30, step: 0.1 },
  { key: 'm2_yoy', label: 'Money Supply (M2) Growth', unit: '%', min: -10, max: 25, step: 0.1 },
  { key: 'wages_yoy', label: 'Wage Growth', unit: '%', min: -5, max: 20, step: 0.1 },
  { key: 'indpro_yoy', label: 'Industrial Production Growth', unit: '%', min: -20, max: 20, step: 0.1 },
  { key: 'fed_funds', label: 'Federal Funds Rate', unit: '%', min: 0, max: 15, step: 0.05 },
  { key: 'unemployment', label: 'Unemployment Rate', unit: '%', min: 0, max: 25, step: 0.1 },
  { key: 'treasury_10y', label: '10-Year Treasury Yield', unit: '%', min: 0, max: 15, step: 0.05 },
]


function Scenario() {
  const [values, setValues] = useState({ ...baseline })
  const [results, setResults] = useState(null)
  const [baselineResults, setBaselineResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchBaseline = async () => {
      try {
        const response = await fetch(
  'http://127.0.0.1:8000/forecast/baseline',
  {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('access_token')}`
    }
  }
)

        if (!response.ok) {
          throw new Error('Unable to load baseline forecast.')
        }

        const data = await response.json()
        setBaselineResults(data)
      } catch (err) {
        console.error('Baseline forecast error:', err)
      }
    }

    fetchBaseline()
  }, [])

  const updateValue = (key, value) => {
    setValues(previous => ({
      ...previous,
      [key]: Number(value),
    }))
    setResults(null)
    setError('')
  }

  const resetScenario = () => {
    setValues({ ...baseline })
    setResults(null)
    setError('')
  }

  const changedCount = indicators.filter(
    item => values[item.key] !== baseline[item.key]
  ).length

  const runSimulation = async () => {
    setLoading(true)
    setError('')
    setResults(null)

    try {
  const response = await fetch(
    'http://127.0.0.1:8000/scenario/simulate',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sessionStorage.getItem('access_token')}`
      },
      body: JSON.stringify(values),
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      data.detail || 'Unable to run scenario simulation.'
    )
  }

  setResults(data)
    } catch (err) {
      setError(
        err.message || 'Backend connection failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="scenario-page">
      <aside className="scenario-sidebar">
        <div className="scenario-brand">
          <span>IFE</span>
          <div>
            <h2>Inflation Engine</h2>
            <p>Forecast Intelligence</p>
          </div>
        </div>

        <nav className="scenario-nav">
          <Link to="/dashboard">▦ Dashboard</Link>
          <Link to="/forecast">↗ Forecast Analysis</Link>
          <Link to="/scenario" className="active">◇ Scenario Simulator</Link>
          <Link to="/explainable-ai">✧ Explainable AI</Link>
          <Link to="/risk-analysis">⌁ Risk Analysis</Link>
        </nav>

        <Link to="/" className="scenario-back">← Back to Website</Link>
      </aside>

      <main className="scenario-main">
        <header className="scenario-header">
          <div>
            <span className="scenario-eyebrow">WHAT-IF ANALYSIS</span>
            <h1>Scenario Simulator</h1>
            <p>Explore how changes in economic indicators may affect inflation.</p>
          </div>
          <span className="scenario-date">Baseline: Oct 2026</span>
        </header>

        <section className="scenario-info">
          <h3>Customize Economic Conditions</h3>
          <p>
            Adjust the economic indicators below to build your own hypothetical
            scenario. Baseline values are taken from the latest feature dataset.
          </p>
        </section>

        <section className="scenario-grid">
          {indicators.map(item => (
            <article className="scenario-card" key={item.key}>
              <div className="scenario-card-heading">
                <label htmlFor={item.key}>{item.label}</label>
                <strong>{values[item.key].toFixed(2)}{item.unit}</strong>
              </div>

              <input
                id={item.key}
                type="range"
                min={item.min}
                max={item.max}
                step={item.step}
                value={values[item.key]}
                onChange={event => updateValue(item.key, event.target.value)}
              />

              <div className="scenario-range">
                <span>Baseline: {baseline[item.key].toFixed(2)}%</span>
                <span>
                  {values[item.key] > baseline[item.key] ? '▲ Increased' :
                    values[item.key] < baseline[item.key] ? '▼ Decreased' : '● Unchanged'}
                </span>
              </div>
            </article>
          ))}
        </section>

        <section className="scenario-summary">
          <div>
            <span className="scenario-eyebrow">SCENARIO SUMMARY</span>
            <h2>{changedCount} of 8 indicators modified</h2>
            <p>
              Your hypothetical economic conditions are ready for simulation.
            </p>
          </div>

          <button onClick={resetScenario}>
            ↺ Reset to Baseline
          </button>
        </section>

        <section className="scenario-pending">
          <h3>Forecast Simulation</h3>
          <p>
            Run the forecasting models using your selected economic conditions.
          </p>

          <button
            onClick={runSimulation}
            disabled={loading}
          >
            {loading ? 'Running Simulation...' : 'Run Simulation'}
          </button>

          {error && (
            <p role="alert">
              Error: {error}
            </p>
          )}

          {results && (
            <div className="scenario-results">
              <h3>Simulation Results</h3>

              <p>Feature Date: {results.feature_date}</p>
              <p>Scenario Type: {results.scenario_type}</p>

              {results.forecasts.map(forecast => {
                const originalForecast = baselineResults?.forecasts?.find(
                  item => item.horizon === forecast.horizon
                )

                const difference = originalForecast
                  ? forecast.inflation_forecast -
                    originalForecast.inflation_forecast
                  : null

                return (
                  <div key={forecast.horizon}>
                    <h4>{forecast.horizon}-Month Forecast</h4>

                    <strong>
                      {forecast.inflation_forecast.toFixed(4)}%
                    </strong>

                    <p>Model: {forecast.model}</p>

                    {originalForecast && (
                      <div className="scenario-comparison">
                        <p>
                          Baseline Forecast:{' '}
                          {originalForecast.inflation_forecast.toFixed(4)}%
                        </p>

                        <p>
                          Difference:{' '}
                          {difference > 0 ? '+' : ''}
                          {difference.toFixed(4)} percentage points
                        </p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default Scenario
