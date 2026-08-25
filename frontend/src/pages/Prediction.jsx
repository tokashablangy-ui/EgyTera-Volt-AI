import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import egyteraLogo from '../assets/egytera-logo.png'
import API_BASE_URL from '../api'

function Prediction() {
  const navigate = useNavigate()

  const [predictionDate, setPredictionDate] = useState('2018-08-01')
  const [predictionTime, setPredictionTime] = useState('18:00')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const menuItems = [
    {
      icon: '⌂',
      label: 'Executive Overview',
      path: '/dashboard',
    },
    {
      icon: '◫',
      label: 'Historical Analytics',
      path: '/historical-analytics',
    },
    {
      icon: '↗',
      label: 'Forecast',
      path: '/forecast',
    },
    {
      icon: '⌁',
      label: 'Prediction',
      path: '/prediction',
      active: true,
    },
    {
      icon: '◇',
      label: 'Business Insights',
      path: '/business-insights',
    },
    {
      icon: '✓',
      label: 'Recommendations',
      path: '/recommendations',
    },
    {
      icon: '✦',
      label: 'AI Executive Analysis',
      path: '/ai-executive-analysis',
    },
    {
      icon: '⚙',
      label: 'Model & System Info',
      path: '/model-system-info',
    },
  ]

  const runPrediction = async () => {
    try {
      setLoading(true)
      setError('')
      setResult(null)

      if (!predictionDate || !predictionTime) {
        setError('Please select both date and time.')
        return
      }

      const datetime = `${predictionDate} ${predictionTime}:00`

      const response = await fetch(
        `${API_BASE_URL}/api/prediction/predict`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            datetime,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || 'Failed to generate prediction'
        )
      }

      setResult(data)
    } catch (err) {
      console.error('Prediction error:', err)

      setError(
        err.message ||
          'Unable to generate prediction. Please check the API.'
      )
    } finally {
      setLoading(false)
    }
  }

  const accuracy = useMemo(() => {
    if (!result) {
      return null
    }

    return Math.max(
      0,
      100 - Number(result.absolute_error_percent || 0)
    )
  }, [result])

  const predictedRatio = useMemo(() => {
    if (!result) {
      return 0
    }

    const maxValue = Math.max(
      Number(result.predicted_load_mw),
      Number(result.actual_load_mw)
    )

    if (!maxValue) {
      return 0
    }

    return Math.min(
      100,
      (Number(result.predicted_load_mw) / maxValue) * 100
    )
  }, [result])

  const actualRatio = useMemo(() => {
    if (!result) {
      return 0
    }

    const maxValue = Math.max(
      Number(result.predicted_load_mw),
      Number(result.actual_load_mw)
    )

    if (!maxValue) {
      return 0
    }

    return Math.min(
      100,
      (Number(result.actual_load_mw) / maxValue) * 100
    )
  }, [result])

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .prediction-page {
          min-height: 100vh;
          display: flex;
          background:
            radial-gradient(
              circle at 72% 0%,
              rgba(37, 99, 235, 0.08),
              transparent 28%
            ),
            #07111f;
          color: #f8fafc;
        }

        .prediction-sidebar {
          width: 270px;
          min-height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          background: #081322;
          border-right: 1px solid rgba(148, 163, 184, 0.12);
          display: flex;
          flex-direction: column;
          z-index: 20;
        }

        .prediction-brand {
          min-height: 100px;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 18px 22px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
        }

        .prediction-logo {
          width: 54px;
          height: 54px;
          object-fit: contain;
          filter:
            drop-shadow(0 0 10px rgba(34, 211, 238, 0.28));
        }

        .prediction-brand h2 {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
        }

        .prediction-brand p {
          margin: 5px 0 0;
          font-size: 11px;
          color: #6f8097;
          letter-spacing: 0.8px;
        }

        .prediction-nav {
          padding: 24px 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }

        .prediction-nav button {
          width: 100%;
          min-height: 52px;
          border: 1px solid transparent;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 0 14px;
          background: transparent;
          color: #8492a6;
          text-align: left;
          cursor: pointer;
          transition: 0.2s ease;
          font-size: 15px;
        }

        .prediction-nav button:hover {
          color: #d7e4f7;
          background: rgba(37, 99, 235, 0.06);
        }

        .prediction-nav button.active {
          color: #8db6ff;
          background: rgba(37, 99, 235, 0.12);
          border-color: rgba(59, 130, 246, 0.18);
        }

        .prediction-main {
          margin-left: 270px;
          width: calc(100% - 270px);
          min-width: 0;
        }

        .prediction-header {
          height: 100px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 40px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
          background: rgba(7, 17, 31, 0.9);
          backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .prediction-header h1 {
          margin: 0;
          font-size: 30px;
          font-weight: 750;
        }

        .prediction-header p {
          margin: 7px 0 0;
          color: #8293aa;
          font-size: 14px;
        }

        .prediction-api-status {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border-radius: 999px;
          border: 1px solid rgba(34, 211, 238, 0.2);
          color: #70d7e8;
          background: rgba(8, 145, 178, 0.06);
          font-size: 13px;
          font-weight: 700;
        }

        .prediction-api-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: currentColor;
          box-shadow: 0 0 10px currentColor;
        }

        .prediction-content {
          width: 100%;
          padding: 34px 40px 55px;
        }

        .prediction-title {
          margin-bottom: 24px;
        }

        .prediction-title h2 {
          margin: 0 0 8px;
          font-size: 32px;
        }

        .prediction-title p {
          margin: 0;
          color: #8293aa;
          font-size: 15px;
        }

        .prediction-layout {
          display: grid;
          grid-template-columns: 330px minmax(0, 1fr);
          gap: 22px;
          align-items: start;
        }

        .prediction-parameter-card {
          position: sticky;
          top: 124px;
          padding: 24px;
          border-radius: 14px;
          border: 1px solid rgba(34, 211, 238, 0.18);
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.96),
              rgba(7, 17, 31, 0.99)
            );
          box-shadow: 0 14px 40px rgba(0, 0, 0, 0.12);
          overflow: hidden;
        }

        .prediction-parameter-card::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          right: 0;
          height: 3px;
          background:
            linear-gradient(
              90deg,
              #22d3ee,
              #60a5fa
            );
        }

        .prediction-parameter-title {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 10px;
        }

        .prediction-parameter-title-icon {
          color: #22d3ee;
          font-size: 19px;
        }

        .prediction-parameter-title h3 {
          margin: 0;
          font-size: 20px;
        }

        .prediction-parameter-card > p {
          margin: 0 0 24px;
          color: #8293aa;
          font-size: 13px;
          line-height: 1.55;
        }

        .prediction-control {
          display: flex;
          flex-direction: column;
          gap: 9px;
          margin-bottom: 18px;
        }

        .prediction-control label {
          color: #a6b7cc;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.4px;
          text-transform: uppercase;
        }

        .prediction-control input {
          width: 100%;
          height: 48px;
          padding: 0 14px;
          border-radius: 9px;
          border: 1px solid rgba(148, 163, 184, 0.18);
          background: #091426;
          color: #f8fafc;
          outline: none;
          color-scheme: dark;
          font-size: 14px;
        }

        .prediction-control input:focus {
          border-color: rgba(34, 211, 238, 0.5);
          box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.05);
        }

        .prediction-info-note {
          display: flex;
          gap: 11px;
          align-items: flex-start;
          margin: 20px 0;
          padding: 14px;
          border-left: 3px solid #22d3ee;
          background: rgba(34, 211, 238, 0.04);
          color: #9fb2c9;
          font-size: 12px;
          line-height: 1.55;
        }

        .prediction-button {
          width: 100%;
          min-height: 48px;
          border-radius: 9px;
          border: 1px solid rgba(96, 165, 250, 0.5);
          background:
            linear-gradient(
              90deg,
              #1265ff,
              #2e74f6
            );
          color: white;
          font-weight: 700;
          font-size: 15px;
          cursor: pointer;
          box-shadow: 0 10px 25px rgba(37, 99, 235, 0.2);
        }

        .prediction-button:hover {
          filter: brightness(1.08);
        }

        .prediction-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .prediction-error {
          margin-bottom: 20px;
          padding: 15px 16px;
          border-radius: 10px;
          border: 1px solid rgba(239, 68, 68, 0.25);
          background: rgba(239, 68, 68, 0.06);
          color: #fca5a5;
          font-size: 14px;
        }

        .prediction-right-column {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .prediction-top-results {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
        }

        .prediction-result-card {
          position: relative;
          min-height: 165px;
          padding: 24px;
          overflow: hidden;
          border-radius: 14px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.98)
            );
        }

        .prediction-result-card::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: var(--accent);
        }

        .prediction-result-card::after {
          content: '';
          position: absolute;
          width: 150px;
          height: 150px;
          right: -50px;
          top: -70px;
          border-radius: 50%;
          background: var(--glow);
          filter: blur(8px);
        }

        .prediction-result-card.predicted {
          --accent: #22d3ee;
          --glow: rgba(34, 211, 238, 0.12);
        }

        .prediction-result-card.actual {
          --accent: #a78bfa;
          --glow: rgba(167, 139, 250, 0.12);
        }

        .prediction-result-card-top {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          position: relative;
          z-index: 1;
        }

        .prediction-result-card-label {
          display: block;
          margin-bottom: 14px;
          color: #91a5be;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.45px;
        }

        .prediction-result-card-value {
          margin: 0;
          color: #f8fafc;
          font-size: 34px;
          line-height: 1.2;
          font-weight: 750;
          position: relative;
          z-index: 1;
        }

        .prediction-result-card-value small {
          margin-left: 6px;
          color: #91a5be;
          font-size: 14px;
          font-weight: 600;
        }

        .prediction-model-badge {
          display: inline-flex;
          margin-top: 14px;
          padding: 6px 9px;
          border-radius: 6px;
          color: var(--accent);
          background: rgba(255, 255, 255, 0.04);
          font-size: 11px;
          font-weight: 700;
          position: relative;
          z-index: 1;
        }

        .prediction-variance-card {
          padding: 24px;
          border-radius: 14px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.98)
            );
        }

        .prediction-variance-title {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 22px;
        }

        .prediction-variance-title span {
          color: #34d399;
          font-size: 19px;
        }

        .prediction-variance-title h3 {
          margin: 0;
          font-size: 20px;
        }

        .prediction-variance-content {
          display: grid;
          grid-template-columns: 230px minmax(0, 1fr);
          gap: 28px;
          align-items: center;
        }

        .prediction-error-stats {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .prediction-error-stat {
          padding: 17px;
          border-radius: 10px;
          background: rgba(148, 163, 184, 0.05);
          border: 1px solid rgba(148, 163, 184, 0.08);
        }

        .prediction-error-stat span {
          display: block;
          margin-bottom: 7px;
          color: #91a5be;
          font-size: 12px;
          text-transform: uppercase;
          font-weight: 700;
        }

        .prediction-error-stat strong {
          color: #fb8d9d;
          font-size: 22px;
        }

        .prediction-accuracy-area {
          min-height: 280px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          border: 1px solid rgba(52, 211, 153, 0.08);
          background:
            radial-gradient(
              circle at center,
              rgba(52, 211, 153, 0.06),
              transparent 52%
            ),
            rgba(7, 17, 31, 0.3);
        }

        .prediction-accuracy-ring {
          --accuracy-angle: 0deg;
          width: 160px;
          height: 160px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          background:
            conic-gradient(
              #34d399 0deg,
              #34d399 var(--accuracy-angle),
              rgba(148, 163, 184, 0.12)
                var(--accuracy-angle),
              rgba(148, 163, 184, 0.12) 360deg
            );
          box-shadow: 0 0 30px rgba(52, 211, 153, 0.1);
        }

        .prediction-accuracy-ring::before {
          content: '';
          position: absolute;
          inset: 11px;
          border-radius: 50%;
          background: #091426;
        }

        .prediction-accuracy-ring-inner {
          position: relative;
          z-index: 1;
          text-align: center;
        }

        .prediction-accuracy-ring-inner strong {
          display: block;
          font-size: 30px;
          color: #6ee7b7;
        }

        .prediction-accuracy-ring-inner span {
          color: #8293aa;
          font-size: 12px;
        }

        .prediction-comparison-mini {
          width: 100%;
          margin-top: 24px;
        }

        .prediction-comparison-labels {
          display: flex;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 8px;
          color: #8293aa;
          font-size: 11px;
        }

        .prediction-comparison-track {
          width: 100%;
          height: 10px;
          border-radius: 999px;
          overflow: hidden;
          background: #0b1728;
          position: relative;
        }

        .prediction-comparison-predicted,
        .prediction-comparison-actual {
          position: absolute;
          left: 0;
          top: 0;
          height: 100%;
          border-radius: 999px;
        }

        .prediction-comparison-actual {
          background: rgba(167, 139, 250, 0.45);
        }

        .prediction-comparison-predicted {
          background:
            linear-gradient(
              90deg,
              #2563eb,
              #22d3ee
            );
          z-index: 2;
        }

        .prediction-model-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 20px 22px;
          border-radius: 14px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.98)
            );
        }

        .prediction-model-left {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .prediction-model-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          color: #60a5fa;
          background: rgba(59, 130, 246, 0.08);
          font-size: 18px;
        }

        .prediction-model-text span {
          display: block;
          margin-bottom: 4px;
          color: #8293aa;
          font-size: 11px;
          text-transform: uppercase;
          font-weight: 700;
        }

        .prediction-model-text strong {
          color: #f8fafc;
          font-size: 14px;
        }

        .prediction-model-button {
          min-height: 40px;
          padding: 0 16px;
          border-radius: 8px;
          border: 1px solid rgba(96, 165, 250, 0.25);
          background: rgba(59, 130, 246, 0.05);
          color: #cfe1ff;
          font-size: 13px;
          cursor: pointer;
        }

        .prediction-model-button:hover {
          background: rgba(59, 130, 246, 0.1);
        }

        .prediction-empty-state {
          min-height: 390px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 14px;
          border: 1px dashed rgba(148, 163, 184, 0.15);
          color: #718096;
          font-size: 15px;
          text-align: center;
          padding: 30px;
        }

        @media (max-width: 1200px) {
          .prediction-layout {
            grid-template-columns: 1fr;
          }

          .prediction-parameter-card {
            position: static;
          }
        }

        @media (max-width: 950px) {
          .prediction-top-results {
            grid-template-columns: 1fr;
          }

          .prediction-variance-content {
            grid-template-columns: 1fr;
          }

          .prediction-error-stats {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 800px) {
          .prediction-sidebar {
            display: none;
          }

          .prediction-main {
            margin-left: 0;
            width: 100%;
          }

          .prediction-header {
            padding: 0 20px;
          }

          .prediction-content {
            padding: 26px 20px 40px;
          }
        }

        @media (max-width: 520px) {
          .prediction-header h1 {
            font-size: 22px;
          }

          .prediction-header p {
            display: none;
          }

          .prediction-title h2 {
            font-size: 26px;
          }

          .prediction-title p {
            font-size: 14px;
          }

          .prediction-error-stats {
            grid-template-columns: 1fr;
          }

          .prediction-result-card-value {
            font-size: 28px;
          }

          .prediction-model-card {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>

      <div className="prediction-page">
        <aside className="prediction-sidebar">
          <div className="prediction-brand">
            <img
              src={egyteraLogo}
              alt="EgyTera Volt AI"
              className="prediction-logo"
            />

            <div>
              <h2>EgyTera Volt AI</h2>
              <p>ENERGY INTELLIGENCE</p>
            </div>
          </div>

          <nav className="prediction-nav">
            {menuItems.map((item) => (
              <button
                type="button"
                key={item.label}
                className={item.active ? 'active' : ''}
                onClick={() => {
                  if (item.path) {
                    navigate(item.path)
                  }
                }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="prediction-main">
          <header className="prediction-header">
            <div>
              <h1>Prediction</h1>

              <p>
                Generate an electricity load prediction for a selected
                historical datetime
              </p>
            </div>

            <div className="prediction-api-status">
              <span className="prediction-api-dot" />
              API CONNECTED
            </div>
          </header>

          <div className="prediction-content">
            <div className="prediction-title">
              <h2>Single-Time Load Prediction</h2>

              <p>
                Select a datetime within the historical dataset and compare
                the XGBoost prediction with the recorded electricity load.
              </p>
            </div>

            {error && (
              <div className="prediction-error">
                {error}
              </div>
            )}

            <section className="prediction-layout">
              <div className="prediction-parameter-card">
                <div className="prediction-parameter-title">
                  <span className="prediction-parameter-title-icon">
                    ☷
                  </span>

                  <h3>Prediction Parameters</h3>
                </div>

                <p>
                  Select a historical date and time to generate a
                  single electricity load prediction.
                </p>

                <div className="prediction-control">
                  <label>Target Date</label>

                  <input
                    type="date"
                    value={predictionDate}
                    min="2002-01-01"
                    max="2018-08-03"
                    onChange={(e) =>
                      setPredictionDate(e.target.value)
                    }
                  />
                </div>

                <div className="prediction-control">
                  <label>Target Time</label>

                  <input
                    type="time"
                    value={predictionTime}
                    step="3600"
                    onChange={(e) =>
                      setPredictionTime(e.target.value)
                    }
                  />
                </div>

                <div className="prediction-info-note">
                  <span>ⓘ</span>

                  <span>
                    When an actual historical value is available,
                    the prediction is compared with the recorded
                    load for validation.
                  </span>
                </div>

                <button
                  type="button"
                  className="prediction-button"
                  onClick={runPrediction}
                  disabled={loading}
                >
                  {loading
                    ? 'Predicting...'
                    : '⚡ Predict Load'}
                </button>
              </div>

              <div className="prediction-right-column">
                {result ? (
                  <>
                    <section className="prediction-top-results">
                      <div className="prediction-result-card predicted">
                        <div className="prediction-result-card-top">
                          <div>
                            <span className="prediction-result-card-label">
                              Predicted Load
                            </span>
                          </div>

                          <span>◉</span>
                        </div>

                        <h3 className="prediction-result-card-value">
                          {result.predicted_load_mw.toLocaleString(
                            undefined,
                            {
                              maximumFractionDigits: 2,
                            }
                          )}
                          <small>MW</small>
                        </h3>

                        <span className="prediction-model-badge">
                          XGBoost Model
                        </span>
                      </div>

                      <div className="prediction-result-card actual">
                        <div className="prediction-result-card-top">
                          <div>
                            <span className="prediction-result-card-label">
                              Actual Recorded Load
                            </span>
                          </div>

                          <span>▣</span>
                        </div>

                        <h3 className="prediction-result-card-value">
                          {result.actual_load_mw.toLocaleString(
                            undefined,
                            {
                              maximumFractionDigits: 2,
                            }
                          )}
                          <small>MW</small>
                        </h3>

                        <span className="prediction-model-badge">
                          Historical Record
                        </span>
                      </div>
                    </section>

                    <section className="prediction-variance-card">
                      <div className="prediction-variance-title">
                        <span>▣</span>
                        <h3>Variance Analysis</h3>
                      </div>

                      <div className="prediction-variance-content">
                        <div className="prediction-error-stats">
                          <div className="prediction-error-stat">
                            <span>Absolute Error</span>

                            <strong>
                              {result.absolute_error_mw.toLocaleString(
                                undefined,
                                {
                                  maximumFractionDigits: 2,
                                }
                              )}{' '}
                              MW
                            </strong>
                          </div>

                          <div className="prediction-error-stat">
                            <span>Error Percentage</span>

                            <strong>
                              {result.absolute_error_percent.toLocaleString(
                                undefined,
                                {
                                  maximumFractionDigits: 2,
                                }
                              )}
                              %
                            </strong>
                          </div>
                        </div>

                        <div className="prediction-accuracy-area">
                          <div
                            className="prediction-accuracy-ring"
                            style={{
                              '--accuracy-angle': `${Math.min(
                                360,
                                Math.max(
                                  0,
                                  (accuracy / 100) * 360
                                )
                              )}deg`,
                            }}
                          >
                            <div className="prediction-accuracy-ring-inner">
                              <strong>
                                {accuracy.toFixed(2)}%
                              </strong>
                              <span>Accuracy</span>
                            </div>
                          </div>

                          <div className="prediction-comparison-mini">
                            <div className="prediction-comparison-labels">
                              <span>
                                Pred:{' '}
                                {(
                                  result.predicted_load_mw / 1000
                                ).toFixed(1)}
                                k
                              </span>

                              <span>
                                Actual:{' '}
                                {(
                                  result.actual_load_mw / 1000
                                ).toFixed(1)}
                                k
                              </span>
                            </div>

                            <div className="prediction-comparison-track">
                              <div
                                className="prediction-comparison-actual"
                                style={{
                                  width: `${actualRatio}%`,
                                }}
                              />

                              <div
                                className="prediction-comparison-predicted"
                                style={{
                                  width: `${predictedRatio}%`,
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    <section className="prediction-model-card">
                      <div className="prediction-model-left">
                        <div className="prediction-model-icon">
                          ⚙
                        </div>

                        <div className="prediction-model-text">
                          <span>
                            Active Model Architecture
                          </span>

                          <strong>
                            {result.model}
                          </strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="prediction-model-button"
                        onClick={() =>
                          navigate('/model-system-info')
                        }
                      >
                        View Model Details
                      </button>
                    </section>
                  </>
                ) : (
                  <div className="prediction-empty-state">
                    Select a historical date and time, then press
                    Predict Load to evaluate the XGBoost model.
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>
    </>
  )
}

export default Prediction