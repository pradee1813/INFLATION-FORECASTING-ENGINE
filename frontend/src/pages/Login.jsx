
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/Login.css'

function Login() {
  const navigate = useNavigate()

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const form = e.target
    const email = form.email.value.trim()
    const password = form.password.value

    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Login failed.')
      }

      sessionStorage.setItem('access_token', data.access_token)
      sessionStorage.setItem('user', JSON.stringify(data.user))

      navigate('/dashboard')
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
          <span className="login-kicker">WELCOME BACK</span>
          <h1>Sign in to your account</h1>
          <p>Access your inflation intelligence dashboard.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Email address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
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

          {error && <p style={{ color: '#ff6b6b' }}>{error}</p>}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? 'Signing In...' : 'Sign In →'}
          </button>
        </form>

        <div className="login-divider">
          <span>NEW TO THE PLATFORM?</span>
        </div>

        <p className="signup-text">
          Don't have an account? <Link to="/signup">Create account</Link>
        </p>

        <Link to="/" className="back-home">
          ← Back to Website
        </Link>
      </div>
    </div>
  )
}

export default Login
