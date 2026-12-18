
import { Link } from 'react-router-dom'
import '../styles/Login.css'

function Login() {
  return (
    <div className="login-page">
      <div className="login-brand">
        <span className="brand-icon">I</span>
        <span>INFLATION ENGINE</span>
      </div>

      <div className="login-container">
        <div className="login-heading">
          <span className="login-kicker">WELCOME BACK</span>
          <h1>Sign in to your account</h1>
          <p>Access your inflation intelligence dashboard.</p>
        </div>

        <form onSubmit={(e) => e.preventDefault()}>
          <label>Email address</label>
          <input
            type="email"
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            required
          />

          <div className="login-options">
            <label className="remember">
              <input type="checkbox" />
              Remember me
            </label>
            <a href="#forgot">Forgot password?</a>
          </div>

          <button type="submit" className="login-submit">
            Sign In <span>→</span>
          </button>
        </form>

        <div className="login-divider">
          <span>NEW TO THE PLATFORM?</span>
        </div>

        <p className="signup-text">
          Don't have an account? <Link to="/signup">Create account</Link>
        </p>

        <Link to="/" className="back-home">← Back to Home</Link>
      </div>

      <p className="login-footer">
        © 2026 Inflation Forecasting Engine · Economic Intelligence Platform
      </p>
    </div>
  )
}

export default Login
