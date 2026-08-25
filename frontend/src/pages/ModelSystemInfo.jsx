import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import egyteraLogo from '../assets/egytera-logo.png'
import API_BASE_URL from '../api'

function ModelSystemInfo() {
  const navigate = useNavigate()

  const [modelInfo, setModelInfo] = useState(null)
  const [loading, setLoading] = useState(true)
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
      active: true,
    },
  ]

  useEffect(() => {
    const loadModelInfo = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `${API_BASE_URL}/api/prediction/model-info`
        )

        const result = await response.json()

        if (!response.ok) {
          throw new Error(
            result.detail || 'Failed to load model information'
          )
        }

        setModelInfo(result)
      } catch (err) {
        console.error('Model info error:', err)

        setError(
          err.message ||
            'Unable to load model information. Please check the API.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadModelInfo()
  }, [])

  const formatNumber = (value, digits = 2) => {
    if (value === null || value === undefined) {
      return '—'
    }

    return Number(value).toLocaleString(undefined, {
      maximumFractionDigits: digits,
    })
  }

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .system-page {
          min-height: 100vh;
          display: flex;
          background:
            radial-gradient(
              circle at 75% 0%,
              rgba(37, 99, 235, 0.08),
              transparent 25%
            ),
            #07111f;
          color: #f8fafc;
        }

        .system-sidebar {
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

        .system-brand {
          min-height: 92px;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 18px 22px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
        }

        .system-logo {
          width: 50px;
          height: 50px;
          object-fit: contain;
          filter:
            drop-shadow(0 0 10px rgba(34, 211, 238, 0.28));
        }

        .system-brand h2 {
          margin: 0;
          font-size: 20px;
        }

        .system-brand p {
          margin: 4px 0 0;
          font-size: 12px;
          color: #6f8097;
          letter-spacing: 0.8px;
        }

        .system-nav {
          padding: 24px 14px;
          display: flex;
          flex-direction: column;
          gap: 7px;
          flex: 1;
        }

        .system-nav button {
          width: 100%;
          min-height: 49px;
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

        .system-nav button:hover {
          color: #d7e4f7;
          background: rgba(37, 99, 235, 0.06);
        }

        .system-nav button.active {
          color: #8db6ff;
          background: rgba(37, 99, 235, 0.12);
          border-color: rgba(59, 130, 246, 0.18);
        }

        .system-main {
          margin-left: 270px;
          width: calc(100% - 270px);
        }

        .system-header {
          height: 92px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 34px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
          background: rgba(7, 17, 31, 0.85);
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .system-header h1 {
          margin: 0;
          font-size: 27px;
        }

        .system-header p {
          margin: 6px 0 0;
          color: #718096;
          font-size: 14px;
        }

        .system-status {
          padding: 9px 14px;
          border-radius: 999px;
          border: 1px solid rgba(34, 211, 238, 0.2);
          color: #70d7e8;
          background: rgba(8, 145, 178, 0.06);
          font-size: 13px;
          font-weight: 700;
        }

        .system-content {
          padding: 30px 34px 45px;
        }

        .system-title {
          margin-bottom: 24px;
        }

        .system-title h2 {
          margin: 0 0 7px;
          font-size: 30px;
        }

        .system-title p {
          margin: 0;
          color: #718096;
          font-size: 15px;
        }

        .system-loading {
          min-height: 300px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          font-size: 14px;
        }

        .system-error {
          margin-bottom: 20px;
          padding: 14px 16px;
          border-radius: 8px;
          border: 1px solid rgba(239, 68, 68, 0.25);
          background: rgba(239, 68, 68, 0.06);
          color: #fca5a5;
          font-size: 14px;
        }

        .model-overview {
          border: 1px solid rgba(34, 211, 238, 0.17);
          border-radius: 12px;
          background:
            linear-gradient(
              145deg,
              rgba(8, 35, 57, 0.8),
              rgba(7, 17, 31, 0.96)
            );
          padding: 24px;
          margin-bottom: 20px;
        }

        .model-overview-label {
          display: inline-block;
          padding: 6px 10px;
          margin-bottom: 12px;
          border-radius: 999px;
          background: rgba(34, 211, 238, 0.08);
          border: 1px solid rgba(34, 211, 238, 0.14);
          color: #67e8f9;
          font-size: 11px;
          font-weight: 700;
        }

        .model-overview h3 {
          margin: 0 0 9px;
          font-size: 22px;
        }

        .model-overview p {
          margin: 0;
          color: #8ea0b6;
          font-size: 14px;
          line-height: 1.7;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 20px;
        }

        .metric-card {
          position: relative;
          overflow: hidden;
          min-height: 140px;
          padding: 20px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.97)
            );
        }

        .metric-card::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          width: 3px;
          height: 100%;
          background: linear-gradient(#22d3ee, #2563eb);
        }

        .metric-card span {
          display: block;
          color: #8796aa;
          font-size: 12px;
          text-transform: uppercase;
          margin-bottom: 18px;
        }

        .metric-card strong {
          display: block;
          color: #dbeafe;
          font-size: 25px;
        }

        .metric-card small {
          display: block;
          color: #586a80;
          font-size: 12px;
          margin-top: 9px;
        }

        .model-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 20px;
        }

        .system-card {
          border: 1px solid rgba(148, 163, 184, 0.13);
          border-radius: 10px;
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.97)
            );
          overflow: hidden;
        }

        .system-card-header {
          min-height: 67px;
          padding: 0 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(148, 163, 184, 0.09);
        }

        .system-card-header h3 {
          margin: 0;
          font-size: 17px;
        }

        .system-card-header span {
          color: #65778e;
          font-size: 12px;
        }

        .system-card-content {
          padding: 20px;
        }

        .metric-row {
          display: flex;
          justify-content: space-between;
          gap: 20px;
          align-items: center;
          padding: 13px 0;
          border-bottom: 1px solid rgba(148, 163, 184, 0.08);
        }

        .metric-row:last-child {
          border-bottom: 0;
        }

        .metric-row span {
          color: #718096;
          font-size: 13px;
        }

        .metric-row strong {
          color: #dbeafe;
          font-size: 13px;
          text-align: right;
        }

        .features-card {
          margin-bottom: 20px;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
        }

        .feature-chip {
          padding: 12px 14px;
          border-radius: 8px;
          border: 1px solid rgba(59, 130, 246, 0.12);
          background: rgba(37, 99, 235, 0.045);
          color: #9db4d2;
          font-size: 13px;
          font-family: monospace;
        }

        .system-info-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .system-info-card {
          padding: 20px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          background: rgba(8, 19, 34, 0.65);
        }

        .system-info-card span {
          display: block;
          color: #718096;
          font-size: 12px;
          margin-bottom: 9px;
        }

        .system-info-card strong {
          color: #dbeafe;
          font-size: 15px;
        }

        .system-note {
          margin-top: 20px;
          padding: 16px 18px;
          border-radius: 9px;
          border: 1px solid rgba(34, 211, 238, 0.12);
          background: rgba(8, 145, 178, 0.04);
          color: #718096;
          font-size: 12px;
          line-height: 1.7;
        }

        @media (max-width: 1100px) {
          .metrics-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .features-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .system-info-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 900px) {
          .model-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 800px) {
          .system-sidebar {
            display: none;
          }

          .system-main {
            margin-left: 0;
            width: 100%;
          }

          .system-header,
          .system-content {
            padding-left: 18px;
            padding-right: 18px;
          }

          .metrics-grid,
          .features-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="system-page">
        <aside className="system-sidebar">
          <div className="system-brand">
            <img
              src={egyteraLogo}
              alt="EgyTera Volt AI"
              className="system-logo"
            />

            <div>
              <h2>EgyTera Volt AI</h2>
              <p>ENERGY INTELLIGENCE</p>
            </div>
          </div>

          <nav className="system-nav">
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

        <main className="system-main">
          <header className="system-header">
            <div>
              <h1>Model & System Info</h1>

              <p>
                Machine learning architecture, validation metrics and
                system configuration
              </p>
            </div>

            <div className="system-status">
              MODEL READY
            </div>
          </header>

          <div className="system-content">
            <div className="system-title">
              <h2>Model Performance & Architecture</h2>

              <p>
                Review the forecasting model, engineered features and
                validated performance metrics.
              </p>
            </div>

            {error && (
              <div className="system-error">
                {error}
              </div>
            )}

            {loading ? (
              <div className="system-loading">
                Loading model information...
              </div>
            ) : modelInfo ? (
              <>
                <section className="model-overview">
                  <span className="model-overview-label">
                    FORECASTING MODEL
                  </span>

                  <h3>{modelInfo.model_name}</h3>

                  <p>
                    This XGBoost forecasting model uses time-based,
                    lag-based, rolling-statistical and cyclical features
                    to estimate electricity demand in MW.
                  </p>
                </section>

                <section className="metrics-grid">
                  <div className="metric-card">
                    <span>Training MAE</span>

                    <strong>
                      {formatNumber(
                        modelInfo.training_metrics.mae
                      )}{' '}
                      MW
                    </strong>

                    <small>
                      Mean Absolute Error
                    </small>
                  </div>

                  <div className="metric-card">
                    <span>Training RMSE</span>

                    <strong>
                      {formatNumber(
                        modelInfo.training_metrics.rmse
                      )}{' '}
                      MW
                    </strong>

                    <small>
                      Root Mean Squared Error
                    </small>
                  </div>

                  <div className="metric-card">
                    <span>Training MAPE</span>

                    <strong>
                      {formatNumber(
                        modelInfo.training_metrics.mape
                      )}
                      %
                    </strong>

                    <small>
                      Mean Absolute Percentage Error
                    </small>
                  </div>

                  <div className="metric-card">
                    <span>Training R²</span>

                    <strong>
                      {formatNumber(
                        modelInfo.training_metrics.r2,
                        4
                      )}
                    </strong>

                    <small>
                      Coefficient of determination
                    </small>
                  </div>
                </section>

                <section className="model-grid">
                  <article className="system-card">
                    <div className="system-card-header">
                      <h3>Training Performance</h3>
                      <span>Model Evaluation</span>
                    </div>

                    <div className="system-card-content">
                      <div className="metric-row">
                        <span>MAE</span>
                        <strong>
                          {formatNumber(
                            modelInfo.training_metrics.mae
                          )}{' '}
                          MW
                        </strong>
                      </div>

                      <div className="metric-row">
                        <span>RMSE</span>
                        <strong>
                          {formatNumber(
                            modelInfo.training_metrics.rmse
                          )}{' '}
                          MW
                        </strong>
                      </div>

                      <div className="metric-row">
                        <span>MAPE</span>
                        <strong>
                          {formatNumber(
                            modelInfo.training_metrics.mape
                          )}
                          %
                        </strong>
                      </div>

                      <div className="metric-row">
                        <span>R²</span>
                        <strong>
                          {formatNumber(
                            modelInfo.training_metrics.r2,
                            4
                          )}
                        </strong>
                      </div>
                    </div>
                  </article>

                  <article className="system-card">
                    <div className="system-card-header">
                      <h3>Recursive 7-Day Validation</h3>
                      <span>168-Hour Forecast</span>
                    </div>

                    <div className="system-card-content">
                      <div className="metric-row">
                        <span>MAE</span>
                        <strong>
                          {formatNumber(
                            modelInfo.recursive_7_day_metrics.mae
                          )}{' '}
                          MW
                        </strong>
                      </div>

                      <div className="metric-row">
                        <span>RMSE</span>
                        <strong>
                          {formatNumber(
                            modelInfo.recursive_7_day_metrics.rmse
                          )}{' '}
                          MW
                        </strong>
                      </div>

                      <div className="metric-row">
                        <span>MAPE</span>
                        <strong>
                          {formatNumber(
                            modelInfo.recursive_7_day_metrics.mape
                          )}
                          %
                        </strong>
                      </div>

                      <div className="metric-row">
                        <span>R²</span>
                        <strong>
                          {formatNumber(
                            modelInfo.recursive_7_day_metrics.r2,
                            4
                          )}
                        </strong>
                      </div>
                    </div>
                  </article>
                </section>

                <section className="system-card features-card">
                  <div className="system-card-header">
                    <h3>Model Features</h3>

                    <span>
                      {modelInfo.features.length} features
                    </span>
                  </div>

                  <div className="system-card-content">
                    <div className="features-grid">
                      {modelInfo.features.map((feature) => (
                        <div
                          className="feature-chip"
                          key={feature}
                        >
                          {feature}
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                <section className="system-info-grid">
                  <div className="system-info-card">
                    <span>Model Type</span>
                    <strong>XGBoost Regression</strong>
                  </div>

                  <div className="system-info-card">
                    <span>Recommended Forecast Horizon</span>
                    <strong>168 Hours / 7 Days</strong>
                  </div>

                  <div className="system-info-card">
                    <span>Prediction Unit</span>
                    <strong>Megawatts (MW)</strong>
                  </div>
                </section>

                <div className="system-note">
                  Recursive forecast accuracy is validated for a
                  168-hour horizon. Forecast uncertainty generally
                  increases as recursive predictions extend further
                  into the future.
                </div>
              </>
            ) : null}
          </div>
        </main>
      </div>
    </>
  )
}

export default ModelSystemInfo