
import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../App.css'

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="site-shell">
      <header className="navbar">
        <a className="brand" href="#">
          <span className="brand-icon">I</span>
          <span>INFLATION<span className="brand-light"> ENGINE</span></span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          ☰
        </button>

        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <a href="#platform" onClick={() => setMenuOpen(false)}>Platform</a>
          <a href="#forecasts" onClick={() => setMenuOpen(false)}>Forecasts</a>
          <a href="#technology" onClick={() => setMenuOpen(false)}>Technology</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
        </nav>

        <Link className="nav-button" to="/login">Sign In →</Link>

      </header>

      <main>
        <section className="hero-section" id="platform">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="live-dot"></span>
              DATA-DRIVEN INFLATION INTELLIGENCE
            </div>

            <h1>
              Understand inflation.
              <br />
              <span>Anticipate tomorrow.</span>
            </h1>

            <p className="hero-description">
              An intelligent forecasting platform that transforms
              economic indicators into meaningful inflation insights.
              Explore forecasts, simulate scenarios and understand
              the forces shaping the economy.
            </p>

            <div className="hero-actions">
              <a className="primary-button" href="#forecasts">
                Explore Forecasts <span>→</span>
              </a>
              <a className="secondary-button" href="#technology">
                Discover Technology
              </a>
            </div>

            <div className="hero-note">
              <span>✦</span> Powered by machine learning and economic data
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow"></div>
            <div className="visual-card">
              <div className="visual-card-header">
                <div>
                  <span className="small-label">FORECAST SNAPSHOT</span>
                  <h3>US Inflation Outlook</h3>
                </div>
                <span className="snapshot-tag">MODEL OUTPUT</span>
              </div>

              <div className="visual-chart">
                <div className="chart-grid">
                  <span>5.0%</span>
                  <span>4.0%</span>
                  <span>3.0%</span>
                  <span>2.0%</span>
                </div>
                <svg viewBox="0 0 500 190" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#36c8e8" stopOpacity=".3" />
                      <stop offset="100%" stopColor="#36c8e8" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 125 C45 110 60 140 105 100 S175 80 215 105 S285 60 330 75 S405 30 500 45 L500 190 L0 190 Z"
                    fill="url(#chartFill)"
                  />
                  <path
                    d="M0 125 C45 110 60 140 105 100 S175 80 215 105 S285 60 330 75 S405 30 500 45"
                    fill="none"
                    stroke="#36c8e8"
                    strokeWidth="3"
                  />
                </svg>
              </div>

              <div className="chart-caption">
                <span>Illustrative visual</span>
                <span>Inflation trend concept</span>
              </div>

              <div className="visual-divider"></div>

              <div className="snapshot-footer">
                <div>
                  <span className="small-label">MODEL COVERAGE</span>
                  <strong>1M – 12M</strong>
                </div>
                <div>
                  <span className="small-label">CORE ENGINE</span>
                  <strong>Machine Learning</strong>
                </div>
              </div>
            </div>
            <div className="floating-chip">✦ Intelligent Insights</div>
          </div>
        </section>

        <section className="stats-section" id="forecasts">
          <div className="section-heading">
            <div>
              <span className="section-kicker">MODEL BASELINE</span>
              <h2>Forecast snapshot</h2>
            </div>
            <span className="data-date">Feature date · 01 Oct 2026</span>
          </div>

          <div className="stats-grid">
            <article className="stat-card">
              <span className="stat-label">1-MONTH FORECAST</span>
              <strong>4.1092<span>%</span></strong>
              <span className="stat-model">XGBoost · Target Nov 2026</span>
            </article>

            <article className="stat-card">
              <span className="stat-label">3-MONTH FORECAST</span>
              <strong>3.5777<span>%</span></strong>
              <span className="stat-model">Random Forest · Target Jan 2027</span>
            </article>

            <article className="stat-card insight-card">
              <span className="stat-label">FORECASTING ENGINE</span>
              <strong>ML <span>Powered</span></strong>
              <span className="stat-model">Trained economic forecasting models</span>
            </article>
          </div>
        </section>

        <section className="technology-section" id="technology">
          <span className="section-kicker">BUILT FOR ECONOMIC INSIGHT</span>
          <h2>From economic signals to<br />actionable intelligence.</h2>

          <div className="feature-grid">
            <article className="feature-card">
              <span className="feature-number">01</span>
              <div className="feature-icon">↗</div>
              <h3>Forecast Analysis</h3>
              <p>Explore inflation predictions across multiple forecast horizons.</p>
            </article>

            <article className="feature-card">
              <span className="feature-number">02</span>
              <div className="feature-icon">◈</div>
              <h3>Scenario Simulator</h3>
              <p>Explore how changes in economic assumptions may affect inflation.</p>
            </article>

            <article className="feature-card">
              <span className="feature-number">03</span>
              <div className="feature-icon">✳</div>
              <h3>Explainable AI</h3>
              <p>Understand the features influencing model predictions.</p>
            </article>

            <article className="feature-card">
              <span className="feature-number">04</span>
              <div className="feature-icon">⌁</div>
              <h3>Risk Intelligence</h3>
              <p>Explore forecast risk levels and inflation warning signals.</p>
            </article>
          </div>
        </section>

        <section className="about-section" id="about">
          <span className="section-kicker">OUR MISSION</span>
          <h2>Make inflation data<br /><span>easier to understand.</span></h2>
          <p>
            Bringing together economic indicators, machine learning,
            explainable AI and scenario analysis in one forecasting platform.
          </p>
        </section>
      </main>

      <footer className="footer">
        <a className="brand" href="#">
          <span className="brand-icon">I</span>
          <span>INFLATION<span className="brand-light"> ENGINE</span></span>
        </a>
        <span>Economic intelligence through data and AI.</span>
        <span>© 2026 Inflation Forecasting Engine</span>
      </footer>
    </div>
  )
}

export default App
