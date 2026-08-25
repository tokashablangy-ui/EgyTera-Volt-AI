import { useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
} from 'react-router-dom'

import egyteraLogo from './assets/egytera-logo.png'
import Dashboard from './pages/Dashboard'
import HistoricalAnalytics from './pages/HistoricalAnalytics'
import Forecast from './pages/Forecast'
import Prediction from './pages/Prediction'
import BusinessInsights from './pages/BusinessInsights'
import Recommendations from './pages/Recommendations'
import AIExecutiveAnalysis from './pages/AIExecutiveAnalysis'
import ModelSystemInfo from './pages/ModelSystemInfo'
import './App.css'

function AuthPage() {
  const [activeTab, setActiveTab] = useState('login')
  const [showPassword, setShowPassword] = useState(false)

  const navigate = useNavigate()

  const handleLogin = (e) => {
    e.preventDefault()
    navigate('/dashboard')
  }

  return (
    <main className="auth-page">
      <section className="brand-panel">
        <div className="brand-content">
          <div className="logo-mark">
            <img
              src={egyteraLogo}
              alt="EgyTera Volt AI Logo"
              className="brand-logo"
            />
          </div>

          <h1>EgyTera Volt AI</h1>

          <h2>
            Electricity Demand Forecasting & Intelligent
            <br />
            Decision Support
          </h2>

          <div className="brand-badge">
            <span>▣</span>
            OPERATIONAL INTELLIGENCE
          </div>
        </div>

        <div className="energy-wave"></div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-tabs">
            <button
              type="button"
              className={activeTab === 'login' ? 'active' : ''}
              onClick={() => setActiveTab('login')}
            >
              Login
            </button>

            <button
              type="button"
              className={activeTab === 'signup' ? 'active' : ''}
              onClick={() => setActiveTab('signup')}
            >
              Sign Up
            </button>
          </div>

          {activeTab === 'login' ? (
            <div className="auth-content">
              <h2>Welcome Back</h2>

              <p className="auth-subtitle">
                Sign in to access the EgyTera Volt AI dashboard
              </p>

              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label>EMAIL ADDRESS</label>

                  <div className="input-wrapper">
                    <span className="input-icon">✉</span>

                    <input
                      type="email"
                      placeholder="admin@egytera.com"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>PASSWORD</label>

                  <div className="input-wrapper">
                    <span className="input-icon">🔒</span>

                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowPassword((value) => !value)
                      }
                    >
                      {showPassword ? '◉' : '⊘'}
                    </button>
                  </div>
                </div>

                <div className="form-options">
                  <label className="remember">
                    <input type="checkbox" />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    className="link-button"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="primary-button"
                >
                  Sign In
                </button>
              </form>

              <div className="form-divider"></div>

              <p className="switch-text">
                New to EgyTera Volt AI?{' '}
                <button
                  type="button"
                  className="link-button"
                  onClick={() => setActiveTab('signup')}
                >
                  Create Account
                </button>
              </p>
            </div>
          ) : (
            <div className="auth-content">
              <h2>Create Your Account</h2>

              <p className="auth-subtitle">
                Create an account to access the EgyTera Volt AI analytics
                platform
              </p>

              <form onSubmit={(e) => e.preventDefault()}>
                <div className="form-group">
                  <label>FULL NAME</label>

                  <input
                    type="text"
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="form-group">
                  <label>EMAIL ADDRESS</label>

                  <input
                    type="email"
                    placeholder="Enter your email address"
                  />
                </div>

                <div className="form-group">
                  <label>PASSWORD</label>

                  <input
                    type="password"
                    placeholder="Create a password"
                  />
                </div>

                <div className="form-group">
                  <label>CONFIRM PASSWORD</label>

                  <input
                    type="password"
                    placeholder="Confirm your password"
                  />
                </div>

                <button
                  type="submit"
                  className="primary-button"
                >
                  Create Account
                </button>
              </form>

              <div className="form-divider"></div>

              <p className="switch-text">
                Already have an account?{' '}
                <button
                  type="button"
                  className="link-button"
                  onClick={() => setActiveTab('login')}
                >
                  Sign In
                </button>
              </p>
            </div>
          )}
        </div>

        <div className="auth-footer">
          <p>
            🔒 Secure access to electricity analytics, forecasting,
            recommendations, and AI executive analysis
          </p>

          <p>
            © 2026 EgyTera Volt AI. All rights reserved.
          </p>
        </div>
      </section>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<AuthPage />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/historical-analytics"
          element={<HistoricalAnalytics />}
        />

        <Route
          path="/forecast"
          element={<Forecast />}
        />

        <Route
          path="/prediction"
          element={<Prediction />}
        />

        <Route
          path="/business-insights"
          element={<BusinessInsights />}
        />

        <Route
          path="/recommendations"
          element={<Recommendations />}
       />
        <Route
          path="/ai-executive-analysis"
          element={<AIExecutiveAnalysis />}
        />
        <Route
          path="/model-system-info"
          element={<ModelSystemInfo />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App