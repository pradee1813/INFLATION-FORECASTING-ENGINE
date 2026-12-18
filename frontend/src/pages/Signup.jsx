
import { Link } from 'react-router-dom'
import '../styles/Login.css'

function Signup() {
  return (
    <div className="login-page">
      <div className="login-brand">
        <span className="brand-icon">I</span>
        <span>INFLATION ENGINE</span>
      </div>

      <div className="login-container">
        <div className="login-heading">
          <span className="login-kicker">GET STARTED</span>
          <h1>Create your account</h1>
          <p>Join the Inflation Forecasting Intelligence Platform.</p>
        </div>

        <form onSubmit={(e) => e.preventDefault()}>
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password"
            minLength="8"
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            placeholder="Confirm your password"
            minLength="8"
            required
          />

          <button type="submit" className="login-submit">
            Create Account →
          </button>
        </form>

        <div className="login-divider">
          <span>ALREADY HAVE AN ACCOUNT?</span>
        </div>

        <p className="signup-text">
          Already registered? <Link to="/login">Sign In</Link>
        </p>

        <Link to="/" className="back-home">
          ← Back to Home
        </Link>
      </div>

      <p className="login-footer">
        © 2026 Inflation Forecasting Engine · Economic Intelligence Platform
      </p>
    </div>
  )
}

export default Signup
