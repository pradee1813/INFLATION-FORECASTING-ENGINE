import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import '../styles/EconomicOverview.css'

const API_URL = 'http://127.0.0.1:8000/dashboard/overview'

const COLORS = {
  cyan: '#22D3EE',
  violet: '#A78BFA',
  amber: '#F5A524',
  sky: '#5EA8FF',
  line: '#22304D',
  muted: '#9AA9C2'
}

const REGIME_COLORS = [COLORS.sky, COLORS.cyan, COLORS.amber]

const MENU = [
  { to: '/economic-overview', label: 'Economic overview' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/forecast', label: 'Forecast analysis' },
  { to: '/scenario', label: 'Scenario simulator' },
  { to: '/explainable-ai', label: 'Explainable AI' },
  { to: '/risk-analysis', label: 'Risk analysis' },
  { to: '/model-performance', label: 'Model performance' }
]

const DEFAULT_FILTERS = {
  startYear: 2016,
  endYear: 2026,
  horizon: 'all',
  measure: 'both'
}

function KpiCard({ kpi }) {
  const color = kpi.adds_pressure ? COLORS.amber : COLORS.sky
  const arrow = kpi.change > 0 ? '▲' : kpi.change < 0 ? '▼' : '•'
  const isMoney = kpi.unit === '$'
  const sparkColor = kpi.key === 'core' ? COLORS.violet : kpi.key === 'oil' ? COLORS.amber : COLORS.cyan
  const sparkData = kpi.sparkline.map((value, index) => ({ index, value }))

  return (
    <article className="eo-kpi">
      <p className="eo-kpi-label">{kpi.label}</p>
      <p className="eo-kpi-value">
        {isMoney ? `$${Math.round(kpi.value)}` : kpi.value.toFixed(2)}
        {!isMoney && <span className="eo-kpi-unit">{kpi.unit}</span>}
      </p>
      <p className="eo-kpi-change" style={{ color }}>
        {arrow} {kpi.change_text}
      </p>
      <div className="eo-kpi-spark" aria-hidden="true">
        <ResponsiveContainer width="100%" height={30}>
          <LineChart data={sparkData} margin={{ top: 3, right: 2, bottom: 3, left: 2 }}>
            <YAxis hide domain={['dataMin', 'dataMax']} />
            <Line type="monotone" dataKey="value" stroke={sparkColor} strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </article>
  )
}

function BarList({ rows, max, color, format }) {
  return (
    <div className="eo-bars">
      {rows.map(row => (
        <div className="eo-bar-row" key={row.label}>
          <span className="eo-bar-label">{row.label}</span>
          <div className="eo-bar-track">
            <div
              className="eo-bar-fill"
              style={{ width: `${Math.max(2, (Math.abs(row.value) / max) * 100)}%`, background: color }}
            />
          </div>
          <span className="eo-bar-value">{format(row.value)}</span>
        </div>
      ))}
    </div>
  )
}

function EconomicOverview() {
  const navigate = useNavigate()
  const [draft, setDraft] = useState(DEFAULT_FILTERS)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const handleLogout = () => {
    sessionStorage.removeItem('access_token')
    sessionStorage.removeItem('user')
    navigate('/login')
  }

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError('')

      try {
        const token = sessionStorage.getItem('access_token')
        const url = `${API_URL}?start_year=${filters.startYear}&end_year=${filters.endYear}`
        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal
        })

        // Expired or invalid login: go back to the login page
        if (response.status === 401) {
          sessionStorage.removeItem('access_token')
          sessionStorage.removeItem('user')
          navigate('/login', { replace: true })
          return
        }

        const body = await response.json()
        if (!response.ok) {
          throw new Error(body.detail || 'Unable to load the economic overview.')
        }
        setData(body)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message === 'Failed to fetch'
            ? 'Unable to connect to the backend. Is it running on port 8000?'
            : err.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    load()
    return () => controller.abort()
  }, [filters, navigate])

  const firstYear = data?.data_range.first_year ?? 1982
  const lastYear = data?.data_range.last_year ?? 2026
  const years = []
  for (let year = firstYear; year <= lastYear; year += 1) {
    years.push(year)
  }

  const updateDraft = (key) => (event) => {
    const value = key.endsWith('Year') ? Number(event.target.value) : event.target.value
    setDraft(current => ({ ...current, [key]: value }))
  }

  const applyFilters = (event) => {
    event.preventDefault()
    if (draft.startYear > draft.endYear) {
      setError('"From year" must be before "To year".')
      return
    }
    setFilters(draft)
  }

  const resetFilters = () => {
    setDraft(DEFAULT_FILTERS)
    setFilters(DEFAULT_FILTERS)
  }

  const forecasts = (data?.forecasts ?? []).filter(
    item => filters.horizon === 'all' || String(item.horizon) === filters.horizon
  )
  const showHeadline = filters.measure !== 'core'
  const showCore = filters.measure !== 'headline'
  const maxDriver = Math.max(...(data?.drivers ?? [{ value: 1 }]).map(row => Math.abs(row.value)))
  const maxShap = Math.max(...(data?.shap_drivers ?? [{ value: 1 }]).map(row => row.value))

  return (
    <div className="eo-page">
      <nav className="eo-sidebar" aria-label="Main menu">
        <div className="eo-brand">
          <div className="eo-logo">IF</div>
          <div>
            <span className="eo-brand-name">Inflation Engine</span>
            <span className="eo-brand-sub">U.S. forecasting</span>
          </div>
        </div>

        {MENU.map(item => (
          <Link
            key={item.to}
            to={item.to}
            className={`eo-menu-link ${item.to === '/economic-overview' ? 'active' : ''}`}
          >
            <span className="eo-menu-dot" />
            {item.label}
          </Link>
        ))}

        <div className="eo-sidebar-footer">
          <Link to="/" className="eo-menu-link">Back to website</Link>
          <button type="button" className="eo-menu-link eo-signout" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </nav>

      <main className="eo-main">
        <header className="eo-header">
          <div>
            <p className="eo-eyebrow">ECONOMIC OVERVIEW</p>
            <h1 className="eo-title">U.S. Inflation Dashboard</h1>
            <p className="eo-subtitle">
              10 FRED indicators
              {data && ` · data to ${new Date(data.latest_date).toLocaleString('en-US', { month: 'short', year: 'numeric' })}`}
              {` · ${firstYear} onward`}
            </p>
          </div>
          {data?.risk?.level && (
            <div className={`eo-risk eo-risk-${data.risk.level.toLowerCase()}`}>
              <span className="eo-risk-dot" />
              Inflation risk: <strong>{data.risk.level}</strong> · score {data.risk.score}
            </div>
          )}
        </header>

        {error && <p className="eo-error" role="alert">{error}</p>}
        {loading && !data && <p className="eo-message">Loading economic overview...</p>}

        {data && (
          <>
            <section className="eo-kpis" aria-label="Key indicators">
              {data.kpis.map(kpi => <KpiCard key={kpi.key} kpi={kpi} />)}
            </section>
            <p className="eo-legend-note">
              <span style={{ color: COLORS.amber }}>Amber</span> = adds inflation pressure ·{' '}
              <span style={{ color: COLORS.sky }}>Blue</span> = eases pressure
            </p>

            <div className="eo-row">
              <form className="eo-card eo-filters" onSubmit={applyFilters} aria-label="Filters">
                <h2 className="eo-card-title">Filters</h2>

                <label className="eo-field">
                  <span>From year</span>
                  <select value={draft.startYear} onChange={updateDraft('startYear')}>
                    {years.map(year => <option key={year} value={year}>{year}</option>)}
                  </select>
                </label>

                <label className="eo-field">
                  <span>To year</span>
                  <select value={draft.endYear} onChange={updateDraft('endYear')}>
                    {years.map(year => <option key={year} value={year}>{year}</option>)}
                  </select>
                </label>

                <label className="eo-field">
                  <span>Forecast horizon</span>
                  <select value={draft.horizon} onChange={updateDraft('horizon')}>
                    <option value="all">All horizons</option>
                    <option value="1">1 month</option>
                    <option value="3">3 months</option>
                    <option value="6">6 months</option>
                    <option value="12">12 months</option>
                  </select>
                </label>

                <label className="eo-field">
                  <span>Inflation measure</span>
                  <select value={draft.measure} onChange={updateDraft('measure')}>
                    <option value="both">Headline + core</option>
                    <option value="headline">Headline only</option>
                    <option value="core">Core only</option>
                  </select>
                </label>

                <button type="submit" className="eo-btn-primary" disabled={loading}>
                  {loading ? 'Loading...' : 'Apply filters'}
                </button>
                <button type="button" className="eo-btn-secondary" onClick={resetFilters}>
                  Reset
                </button>
              </form>

              <div className="eo-stack">
                <section className="eo-card">
                  <div className="eo-card-head">
                    <div>
                      <h2 className="eo-card-title">Inflation over time</h2>
                      <p className="eo-card-sub">
                        Year-over-year %, monthly, {data.selected_range.start_year}–{data.selected_range.end_year}
                      </p>
                    </div>
                    <ul className="eo-chart-legend">
                      {showHeadline && <li><span style={{ background: COLORS.cyan }} />Headline</li>}
                      {showCore && <li><span style={{ background: COLORS.violet }} />Core</li>}
                    </ul>
                  </div>

                  <ResponsiveContainer width="100%" height={280}>
                    <ComposedChart data={data.inflation_history} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
                      <defs>
                        <linearGradient id="eoArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={COLORS.cyan} stopOpacity={0.28} />
                          <stop offset="100%" stopColor={COLORS.cyan} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke={COLORS.line} vertical={false} />
                      <XAxis
                        dataKey="date"
                        stroke={COLORS.muted}
                        tick={{ fontSize: 12 }}
                        tickFormatter={value => value.slice(0, 4)}
                        minTickGap={40}
                      />
                      <YAxis stroke={COLORS.muted} tick={{ fontSize: 12 }} tickFormatter={value => `${value}%`} />
                      <Tooltip
                        contentStyle={{ background: '#16213A', border: `1px solid ${COLORS.line}`, borderRadius: 10, color: '#E6EDF7' }}
                        formatter={(value, name) => [`${Number(value).toFixed(2)}%`, name]}
                      />
                      <ReferenceLine
                        y={2}
                        stroke={COLORS.muted}
                        strokeDasharray="4 4"
                        label={{ value: 'Fed target 2%', position: 'insideBottomRight', fill: COLORS.muted, fontSize: 11 }}
                      />
                      {showHeadline && (
                        <Area type="monotone" dataKey="headline" name="Headline" stroke={COLORS.cyan} strokeWidth={2.5} fill="url(#eoArea)" dot={false} />
                      )}
                      {showCore && (
                        <Line type="monotone" dataKey="core" name="Core" stroke={COLORS.violet} strokeWidth={2} dot={false} />
                      )}
                    </ComposedChart>
                  </ResponsiveContainer>
                </section>

                <section className="eo-card">
                  <h2 className="eo-card-title">Inflation forecast</h2>
                  <p className="eo-card-sub">
                    From {new Date(data.latest_date).toLocaleString('en-US', { month: 'short', year: 'numeric' })} · best model per horizon · ± typical error
                  </p>
                  <div className="eo-forecasts">
                    {forecasts.map(item => (
                      <div className="eo-forecast" key={item.horizon}>
                        <span className="eo-forecast-when">
                          {item.target_month} · {item.horizon} {item.horizon === 1 ? 'month' : 'months'}
                        </span>
                        <span className="eo-forecast-value">{item.forecast.toFixed(2)}%</span>
                        <span className="eo-forecast-meta">±{item.mae} pp · {item.model}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>

            <div className="eo-grid">
              <section className="eo-card">
                <h2 className="eo-card-title">Price pressure drivers</h2>
                <p className="eo-card-sub">Year-over-year growth, latest month</p>
                <BarList
                  rows={data.drivers}
                  max={maxDriver}
                  color={COLORS.amber}
                  format={value => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`}
                />
              </section>

              <section className="eo-card">
                <h2 className="eo-card-title">What drives the 1-month forecast</h2>
                <p className="eo-card-sub">Mean absolute SHAP value, XGBoost</p>
                <BarList rows={data.shap_drivers} max={maxShap} color={COLORS.violet} format={value => value.toFixed(3)} />
              </section>

              <section className="eo-card">
                <h2 className="eo-card-title">Inflation regimes</h2>
                <p className="eo-card-sub">
                  Share of months in each range, {data.selected_range.start_year}–{data.selected_range.end_year}
                </p>
                <div className="eo-donut-wrap">
                  <div className="eo-donut">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.regimes}
                          dataKey="share"
                          nameKey="label"
                          innerRadius={44}
                          outerRadius={62}
                          paddingAngle={2}
                          stroke="none"
                          isAnimationActive={false}
                        >
                          {data.regimes.map((row, index) => <Cell key={row.label} fill={REGIME_COLORS[index]} />)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="eo-donut-center">
                      <strong>{data.selected_range.months}</strong>
                      <span>months</span>
                    </div>
                  </div>
                  <ul className="eo-donut-legend">
                    {data.regimes.map((row, index) => (
                      <li key={row.label}>
                        <span style={{ background: REGIME_COLORS[index] }} />
                        {row.label}
                        <em>{row.share.toFixed(1)}%</em>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <section className="eo-card">
                <h2 className="eo-card-title">Model performance</h2>
                <p className="eo-card-sub">Test period Oct 2023 – Oct 2026 · error in percentage points</p>
                <table className="eo-table">
                  <thead>
                    <tr>
                      <th scope="col">Horizon</th>
                      <th scope="col">Model</th>
                      <th scope="col" className="num">MAE</th>
                      <th scope="col" className="num">vs naive</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.forecasts.map(item => (
                      <tr key={item.horizon}>
                        <th scope="row">{item.horizon} {item.horizon === 1 ? 'month' : 'months'}</th>
                        <td>{item.model}</td>
                        <td className="num">{item.mae.toFixed(3)}</td>
                        <td className="num eo-good">{item.vs_naive_pct > 0 ? '+' : ''}{Math.round(item.vs_naive_pct)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </div>

            <p className="eo-footnote">
              Source: FRED (CPI, core CPI, PPI, WTI oil, M2, hourly earnings, industrial production,
              Fed funds, unemployment, 10-year Treasury). Forecasts are model estimates, not guarantees.
            </p>
          </>
        )}
      </main>
    </div>
  )
}

export default EconomicOverview
