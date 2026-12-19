
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/Login.css'

function Signup() {
  const navigate = useNavigate()

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const form = e.target
    const full_name = form.fullName.value.trim()
    const email = form.email.value.trim()
    const password = form.password.value
    const confirmPassword = form.confirmPassword.value

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ full_name, email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Registration failed.')
      }

      navigate('/login')
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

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

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            name="fullName"
            required
            minLength="2"
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            name="email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password"
            name="password"
            minLength="8"
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            placeholder="Confirm your password"
            name="confirmPassword"
            minLength="8"
            required
          />

          {error && <p style={{ color: '#ff6b6b' }}>{error}</p>}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account →'}
          </button>
        </form>

        <div className="login-divider">
          <span>ALREADY HAVE AN ACCOUNT?</span>
        </div>

        <p className="signup-text">
          Already registered? <Link to="/login">Sign In</Link>
        </p>

        <Link to="/" className="back-home">
          ← Back to Website
        </Link>
      </div>
    </div>
  )
}

export default Signup
