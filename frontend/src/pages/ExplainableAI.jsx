
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/Dashboard.css'
import '../styles/ExplainableAI.css'

function ExplainableAI() {
  const [horizon, setHorizon] = useState(1)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchExplanation() {
      try {
        setLoading(true)
        setError('')
        setData(null)

        const response = await fetch(
  `http://127.0.0.1:8000/explainability/${horizon}`,
  {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('access_token')}`
    },
    signal: controller.signal
  }
)

        if (!response.ok) {
          throw new Error('Unable to load explanation data.')
        }

        const result = await response.json()
        setData(result)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Something went wrong.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchExplanation()

    return () => controller.abort()
  }, [horizon])

  const features = data?.features || []

  const topFeatures = features.slice(0, 10)

  const maxImpact = Math.max(
    ...topFeatures.map(item => Math.abs(item.shap_value)),
    0.000001
  )

  const positiveCount = features.filter(
    item => item.impact === 'positive'
  ).length

  const negativeCount = features.filter(
    item => item.impact === 'negative'
  ).length

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">
          <span className="brand-icon">I</span>
          <span>INFLATION ENGINE</span>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="sidebar-link">
            Dashboard
          </Link>

          <Link to="/forecast" className="sidebar-link">
            Forecast Analysis
          </Link>

          <Link to="/scenario" className="sidebar-link">
            Scenario Simulator
          </Link>

          <Link to="/explainable-ai" className="sidebar-link active">
            Explainable AI
          </Link>

          <Link to="/risk-analysis" className="sidebar-link">
            Risk Analysis
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <Link to="/" className="sidebar-link">
            Back to Home
          </Link>
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="explain-page">

          <header className="explain-header">
            <span className="explain-eyebrow">
              MODEL TRANSPARENCY
            </span>

            <h1>Explainable AI</h1>

            <p>
              Understand how economic indicators influence
              the inflation forecasting model predictions.
            </p>
          </header>

          <section className="explain-toolbar">
            <label htmlFor="model-horizon">
              Select Forecast Model
            </label>

            <select
              id="model-horizon"
              className="explain-select"
              value={horizon}
              onChange={event => setHorizon(Number(event.target.value))}
            >
              <option value={1}>1-Month - XGBoost</option>
              <option value={3}>3-Month - Random Forest</option>
            </select>
          </section>

          {loading && (
            <div className="explain-loading">
              Loading model explanation...
            </div>
          )}

          {error && (
            <div className="explain-error">
              {error}
              <p>Check whether the FastAPI backend is running.</p>
            </div>
          )}

          {!loading && !error && data && (
            <>
              <section className="explain-card-grid">

                <div className="explain-card">
                  <div className="explain-card-label">
                    Forecast Prediction
                  </div>

                  <div className="explain-card-value">
                    {Number(data.prediction).toFixed(4)}%
                  </div>

                  <small>Model output</small>
                </div>

                <div className="explain-card">
                  <div className="explain-card-label">
                    Selected Model
                  </div>

                  <div className="explain-card-value">
                    {data.model}
                  </div>

                  <small>{data.horizon}-month forecast horizon</small>
                </div>

                <div className="explain-card">
                  <div className="explain-card-label">
                    Feature Date
                  </div>

                  <div className="explain-card-value">
                    {data.feature_date}
                  </div>

                  <small>Latest available feature observation</small>
                </div>

              </section>

              <section className="explain-section">
                <h2>Top Feature Contributions</h2>

                <p className="explain-section-description">
                  Top 10 features ranked by absolute SHAP contribution.
                  Positive values push the model output upward;
                  negative values push it downward.
                </p>

                <div className="explain-feature-list">
                  {topFeatures.map((item, index) => {
                    const width =
                      (Math.abs(item.shap_value) / maxImpact) * 100

                    return (
                      <div className="explain-feature-row" key={item.feature}>
                        <span className="explain-feature-name">
                          {index + 1}. {item.feature}
                        </span>

                        <div className="explain-bar-track">
                          <div
                            className={`explain-bar ${item.impact}`}
                            style={{ width: `${width}%` }}
                          />
                        </div>

                        <span className="explain-bar-value">
                          {item.shap_value > 0 ? '+' : ''}
                          {item.shap_value.toFixed(5)}
                        </span>
                      </div>
                    )
                  })}
                </div>

                <p className="explain-note">
                  SHAP contribution represents the feature's contribution
                  relative to the model's expected output. It should not
                  be interpreted directly as a percentage-point change.
                </p>
              </section>

              <section className="explain-section">
                <h2>Impact Summary</h2>

                <p className="explain-section-description">
                  Direction of feature contributions for the selected
                  observation.
                </p>

                <div className="explain-card-grid">
                  <div className="explain-card">
                    <div className="explain-card-label">
                      Positive Contributions
                    </div>

                    <div className="explain-card-value">
                      {positiveCount}
                    </div>

                    <span className="explain-impact positive">
                      Positive
                    </span>
                  </div>

                  <div className="explain-card">
                    <div className="explain-card-label">
                      Negative Contributions
                    </div>

                    <div className="explain-card-value">
                      {negativeCount}
                    </div>

                    <span className="explain-impact negative">
                      Negative
                    </span>
                  </div>
                </div>
              </section>
            </>
          )}

        </div>
      </main>
    </div>
  )
}

export default ExplainableAI
