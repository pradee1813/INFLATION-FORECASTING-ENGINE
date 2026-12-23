
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts'
import '../styles/Dashboard.css'

// Reusable Economic Indicator Chart
function EconomicIndicatorChart({
  title,
  data,
  dataKey,
  label,
  stroke,
  loading,
  error
}) {
  return (
    <div className="dashboard-section">
      <div className="dashboard-section-heading">
        <div>
          <span className="dashboard-eyebrow">
            ECONOMIC INDICATOR
          </span>
          <h2>{title}</h2>
        </div>
        <span className="data-source">
          {data.length} Months
        </span>
      </div>

      <div className="dashboard-chart-container">

        {loading && (
          <p className="api-message">
            Loading {title}...
          </p>
        )}

        {error && (
          <p className="api-error">{error}</p>
        )}

        {!loading && !error && data.length > 0 && (
          <ResponsiveContainer width="100%" height={350}>
            <LineChart
              data={data}
              margin={{
                top: 15,
                right: 25,
                left: 5,
                bottom: 10
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#26364b"
              />

              <XAxis
                dataKey="date"
                tickFormatter={(value) => value.slice(0, 4)}
                stroke="#9aabc1"
                minTickGap={35}
              />

              <YAxis
                stroke="#9aabc1"
                tickFormatter={(value) => `${value}%`}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: '#101e32',
                  border: '1px solid #29435e',
                  borderRadius: '8px',
                  color: '#ffffff'
                }}
                labelFormatter={(value) => `Date: ${value}`}
                formatter={(value) => [
                  `${Number(value).toFixed(2)}%`,
                  label
                ]}
              />

              <Legend />

              <Line
                type="monotone"
                dataKey={dataKey}
                name={label}
                stroke={stroke}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}

        {!loading && !error && data.length === 0 && (
          <p className="api-message">
            No economic indicator data available.
          </p>
        )}

      </div>

      <p className="feature-date">
        Source: model_features.csv · Monthly observations
      </p>
    </div>
  )
}

function Dashboard() {
  const [forecastData, setForecastData] = useState(null)
  const navigate = useNavigate()

const user = JSON.parse(sessionStorage.getItem('user') || 'null')

const handleLogout = () => {
  sessionStorage.removeItem('access_token')
  sessionStorage.removeItem('user')
  navigate('/login')
}

  const [chartData, setChartData] = useState([])
  const [economicData, setEconomicData] = useState([])

  const [chartRange, setChartRange] = useState('ALL')

  const [loading, setLoading] = useState(true)
  const [chartLoading, setChartLoading] = useState(true)
  const [economicLoading, setEconomicLoading] = useState(true)

  const [error, setError] = useState('')
  const [chartError, setChartError] = useState('')
  const [economicError, setEconomicError] = useState('')

  // Baseline Forecast API
  useEffect(() => {
    fetch('http://127.0.0.1:8000/forecast/baseline', {
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem('access_token')}`
  }
})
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

  // Historical Inflation Chart API
  useEffect(() => {
    fetch('http://127.0.0.1:8000/dashboard/charts', {
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem('access_token')}`
  }
})
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load chart data')
        }
        return response.json()
      })
      .then((data) => {
        setChartData(data.chart_data || [])
        setChartLoading(false)
      })
      .catch(() => {
        setChartError('Unable to load historical inflation chart.')
        setChartLoading(false)
      })
  }, [])

  // Economic Indicators API
  useEffect(() => {
    fetch('http://127.0.0.1:8000/dashboard/economic-indicators', {
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem('access_token')}`
  }
})
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load economic indicators')
        }
        return response.json()
      })
      .then((data) => {
        setEconomicData(data.chart_data || [])
        setEconomicLoading(false)
      })
      .catch(() => {
        setEconomicError('Unable to load economic indicators.')
        setEconomicLoading(false)
      })
  }, [])

  // Shared Date Range Filter
  const filteredChartData =
    chartRange === 'ALL'
      ? chartData
      : chartData.slice(-Number(chartRange) * 12)

  const filteredEconomicData =
    chartRange === 'ALL'
      ? economicData
      : economicData.slice(-Number(chartRange) * 12)

  return (
    <div className="dashboard-layout">

      <aside className="dashboard-sidebar">

        <Link to="/" className="dashboard-brand">
          <span className="brand-icon">I</span>
          <span>INFLATION ENGINE</span>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">

          <Link to="/dashboard" className="sidebar-link active">
            ▦ Dashboard
          </Link>

          <Link to="/forecast" className="sidebar-link">
            ↗ Forecast Analysis
          </Link>

          <Link to="/scenario" className="sidebar-link">
            ◈ Scenario Simulator
          </Link>

          <Link to="/explainable-ai" className="sidebar-link">
            ✧ Explainable AI
          </Link>

          <Link to="/risk-analysis" className="sidebar-link">
            ⌁ Risk Analysis
          </Link>

          <Link to="/model-performance" className="sidebar-link">
            ▥ Model Performance
          </Link>

          <Link to="/economic-overview" className="sidebar-link">
            ◉ Economic Overview
          </Link>

        </nav>

        <div className="sidebar-bottom">

  <div className="user-profile">
    <span className="user-avatar">
      {user?.full_name?.charAt(0).toUpperCase() || 'U'}
    </span>

    <div>
      <strong>{user?.full_name || 'User'}</strong>
      <p>{user?.email || ''}</p>
    </div>
  </div>

  <Link to="/" className="sidebar-link">
    ← Back to Website
  </Link>

  <button
    type="button"
    className="sidebar-link"
    onClick={handleLogout}
  >
    ↪ Sign Out
  </button>

</div>

      </aside>

      <main className="dashboard-main">

        {/* Dashboard Header */}
        <header className="dashboard-header">

          <div>
            <span className="dashboard-eyebrow">
              ECONOMIC INTELLIGENCE PLATFORM
            </span>

            <h1>Dashboard</h1>

            <p>
              Monitor inflation trends and forecasting insights.
            </p>
          </div>

          <div className="dashboard-status">
            <span className="status-dot"></span>
            Forecast Platform
          </div>

        </header>

        {/* Welcome Section */}
        <section className="dashboard-welcome">

          <div>
            <span>WELCOME TO YOUR WORKSPACE</span>

            <h2>Inflation Intelligence Overview</h2>

            <p>
              Explore model predictions and economic indicators.
            </p>
          </div>

          <div className="welcome-symbol">I</div>

        </section>

        {/* Baseline Forecasts */}
        <section className="dashboard-section">

          <div className="dashboard-section-heading">

            <div>
              <span className="dashboard-eyebrow">
                MODEL OUTPUT
              </span>

              <h2>Baseline Forecasts</h2>
            </div>

            <span className="data-source">
              FastAPI Backend
            </span>

          </div>

          {loading && (
            <p className="api-message">
              Loading forecast data...
            </p>
          )}

          {error && (
            <p className="api-error">{error}</p>
          )}

          {forecastData && (
            <>
              <p className="feature-date">
                Feature date: {forecastData.feature_date}
              </p>

              <div className="dashboard-kpi-grid">

                {forecastData.forecasts.map((forecast) => (
                  <article
                    className="dashboard-kpi"
                    key={forecast.horizon}
                  >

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

        {/* Historical Inflation Chart */}
        <section className="dashboard-section">

          <div className="dashboard-section-heading">

            <div>
              <span className="dashboard-eyebrow">
                HISTORICAL DATA
              </span>

              <h2>Inflation Trends</h2>

              <p>
                Monthly Year-on-Year inflation comparison
              </p>
            </div>

            <span className="data-source">
              {filteredChartData.length} Months
            </span>

          </div>

          {/* Date Range Filters */}
          <div className="chart-filter-buttons">

            {[
              { label: '1Y', value: '1' },
              { label: '3Y', value: '3' },
              { label: '5Y', value: '5' },
              { label: '10Y', value: '10' },
              { label: 'ALL', value: 'ALL' }
            ].map((range) => (
              <button
                key={range.value}
                type="button"
                className={`chart-filter-btn ${
                  chartRange === range.value ? 'active' : ''
                }`}
                onClick={() => setChartRange(range.value)}
              >
                {range.label}
              </button>
            ))}

          </div>

          <div className="dashboard-chart-container">

            {chartLoading && (
              <p className="api-message">
                Loading historical chart...
              </p>
            )}

            {chartError && (
              <p className="api-error">{chartError}</p>
            )}

            {!chartLoading && !chartError && chartData.length > 0 && (
              <ResponsiveContainer width="100%" height={350}>
                <LineChart
                  data={filteredChartData}
                  margin={{
                    top: 15,
                    right: 25,
                    left: 5,
                    bottom: 10
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#26364b"
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={(value) => value.slice(0, 4)}
                    stroke="#9aabc1"
                    minTickGap={35}
                  />

                  <YAxis
                    stroke="#9aabc1"
                    tickFormatter={(value) => `${value}%`}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101e32',
                      border: '1px solid #29435e',
                      borderRadius: '8px',
                      color: '#ffffff'
                    }}
                    labelFormatter={(value) => `Date: ${value}`}
                    formatter={(value) => [
                      `${Number(value).toFixed(2)}%`
                    ]}
                  />

                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="inflation"
                    name="Headline Inflation"
                    stroke="#28c7fa"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="core_inflation"
                    name="Core Inflation"
                    stroke="#a78bfa"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />

                </LineChart>
              </ResponsiveContainer>
            )}

            {!chartLoading && !chartError && chartData.length === 0 && (
              <p className="api-message">
                No historical chart data available.
              </p>
            )}

          </div>

          <p className="feature-date">
            Source: model_features.csv · Historical monthly observations
          </p>

        </section>

        {/* Economic Indicators Section */}
        <section className="dashboard-section">

          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                MACROECONOMIC DATA
              </span>

              <h2>Economic Indicators</h2>

              <p>
                Monitor important economic variables influencing inflation.
              </p>
            </div>

            <span className="data-source">
              {filteredEconomicData.length} Months
            </span>
          </div>

          {/* Shared Economic Date Filters */}
          <div className="chart-filter-buttons">

            {[
              { label: '1Y', value: '1' },
              { label: '3Y', value: '3' },
              { label: '5Y', value: '5' },
              { label: '10Y', value: '10' },
              { label: 'ALL', value: 'ALL' }
            ].map((range) => (
              <button
                key={range.value}
                type="button"
                className={`chart-filter-btn ${
                  chartRange === range.value ? 'active' : ''
                }`}
                onClick={() => setChartRange(range.value)}
              >
                {range.label}
              </button>
            ))}

          </div>

          <EconomicIndicatorChart
            title="PPI Inflation Trend"
            data={filteredEconomicData}
            dataKey="ppi"
            label="PPI Inflation"
            stroke="#f59e0b"
            loading={economicLoading}
            error={economicError}
          />

          <EconomicIndicatorChart
            title="Unemployment Rate Trend"
            data={filteredEconomicData}
            dataKey="unemployment"
            label="Unemployment Rate"
            stroke="#34d399"
            loading={economicLoading}
            error={economicError}
          />

          <EconomicIndicatorChart
            title="Federal Funds Rate Trend"
            data={filteredEconomicData}
            dataKey="fed_funds"
            label="Federal Funds Rate"
            stroke="#a78bfa"
            loading={economicLoading}
            error={economicError}
          />

        </section>

        {/* Platform Modules */}
        <section className="dashboard-section">

          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                PLATFORM MODULES
              </span>

              <h2>Explore Intelligence Tools</h2>
            </div>
          </div>

          <div className="dashboard-module-grid">

            <article className="dashboard-module">
              <span>↗</span>
              <h3>Forecast Analysis</h3>
              <p>
                Explore predictions across different time horizons.
              </p>
            </article>

            <article className="dashboard-module">
              <span>◈</span>
              <h3>Scenario Simulator</h3>
              <p>
                Study possible inflation outcomes under changing assumptions.
              </p>
            </article>

            <article className="dashboard-module">
              <span>✧</span>
              <h3>Explainable AI</h3>
              <p>
                Understand the factors influencing model predictions.
              </p>
            </article>

            <article className="dashboard-module">
              <span>⌁</span>
              <h3>Risk Analysis</h3>
              <p>
                Explore inflation risk signals and model assessments.
              </p>
            </article>

            <article className="dashboard-module">
              <span>▥</span>
              <h3>Model Performance</h3>
              <p>
                Compare forecasting models using historical evaluation metrics.
              </p>
            </article>

          </div>

        </section>

        {/* Footer */}
        <footer className="dashboard-footer">
          Inflation Forecasting Engine · Economic Intelligence Platform
        </footer>

      </main>
    </div>
  )
}

export default Dashboard
