import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import egyteraLogo from '../assets/egytera-logo.png'
import API_BASE_URL from '../api'

function Recommendations() {
  const navigate = useNavigate()

  const [data, setData] = useState(null)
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
      active: true,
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

  useEffect(() => {
    const loadRecommendations = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
  `${API_BASE_URL}/api/recommendations/generate`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              hours: 168,
            }),
          }
        )

        const result = await response.json()

        if (!response.ok) {
          throw new Error(
            result.detail || 'Failed to load recommendations'
          )
        }

        setData(result)
      } catch (err) {
        console.error('Recommendations error:', err)

        setError(
          err.message ||
            'Unable to load recommendations. Please check the API.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadRecommendations()
  }, [])

  const priorityClass = (priority) => {
    if (!priority) return 'low'
    return String(priority).toLowerCase()
  }

  const severityClass = (severity) => {
    if (!severity) return 'normal'
    return String(severity).toLowerCase()
  }

  const formatEvidenceKey = (key) =>
    key
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase())

  const formatEvidenceValue = (key, value) => {
    if (value === null || value === undefined) {
      return '—'
    }

    if (key.includes('datetime')) {
      return new Date(value).toLocaleString()
    }

    if (key.includes('percent')) {
      return `${Number(value).toLocaleString(undefined, {
        maximumFractionDigits: 2,
      })}%`
    }

    if (key.includes('mw')) {
      return `${Number(value).toLocaleString(undefined, {
        maximumFractionDigits: 2,
      })} MW`
    }

    return Number.isFinite(Number(value))
      ? Number(value).toLocaleString(undefined, {
          maximumFractionDigits: 2,
        })
      : value
  }

  const highPriorityCount = useMemo(() => {
    if (!data?.recommendations) return 0

    return data.recommendations.filter(
      (item) =>
        String(item.priority).toLowerCase() === 'high'
    ).length
  }, [data])

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .recommendations-page {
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

        .recommendations-sidebar {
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

        .recommendations-brand {
          min-height: 100px;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 18px 22px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
        }

        .recommendations-logo {
          width: 54px;
          height: 54px;
          object-fit: contain;
          filter:
            drop-shadow(
              0 0 10px rgba(34, 211, 238, 0.28)
            );
        }

        .recommendations-brand h2 {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
        }

        .recommendations-brand p {
          margin: 5px 0 0;
          font-size: 11px;
          color: #6f8097;
          letter-spacing: 0.8px;
        }

        .recommendations-nav {
          padding: 24px 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }

        .recommendations-nav button {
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

        .recommendations-nav button:hover {
          color: #d7e4f7;
          background: rgba(37, 99, 235, 0.06);
        }

        .recommendations-nav button.active {
          color: #8db6ff;
          background: rgba(37, 99, 235, 0.12);
          border-color: rgba(59, 130, 246, 0.18);
        }

        .recommendations-main {
          margin-left: 270px;
          width: calc(100% - 270px);
          min-width: 0;
        }

        .recommendations-header {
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

        .recommendations-header h1 {
          margin: 0;
          font-size: 30px;
          font-weight: 750;
        }

        .recommendations-header p {
          margin: 7px 0 0;
          color: #8293aa;
          font-size: 14px;
        }

        .recommendations-api-status {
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

        .recommendations-api-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: currentColor;
          box-shadow: 0 0 10px currentColor;
        }

        .recommendations-content {
          width: 100%;
          padding: 34px 40px 55px;
        }

        .recommendations-title {
          margin-bottom: 26px;
        }

        .recommendations-title h2 {
          margin: 0 0 8px;
          font-size: 32px;
        }

        .recommendations-title p {
          margin: 0;
          color: #8293aa;
          font-size: 15px;
        }

        .recommendations-error {
          margin-bottom: 20px;
          padding: 15px 16px;
          border-radius: 10px;
          border: 1px solid rgba(239, 68, 68, 0.25);
          background: rgba(239, 68, 68, 0.06);
          color: #fca5a5;
          font-size: 14px;
        }

        .recommendations-loading {
          min-height: 400px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #8293aa;
          font-size: 15px;
        }

        .recommendations-kpis {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 28px;
        }

        .recommendation-kpi {
          position: relative;
          overflow: hidden;
          min-height: 165px;
          padding: 22px;
          border-radius: 12px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.98)
            );
        }

        .recommendation-kpi::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: var(--accent);
        }

        .recommendation-kpi::after {
          content: '';
          position: absolute;
          width: 130px;
          height: 130px;
          right: -45px;
          top: -55px;
          border-radius: 50%;
          background: var(--glow);
          filter: blur(8px);
        }

        .recommendation-kpi.cyan {
          --accent: #22d3ee;
          --glow: rgba(34, 211, 238, 0.12);
        }

        .recommendation-kpi.green {
          --accent: #34d399;
          --glow: rgba(52, 211, 153, 0.12);
        }

        .recommendation-kpi.blue {
          --accent: #60a5fa;
          --glow: rgba(59, 130, 246, 0.12);
        }

        .recommendation-kpi-icon {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
          border-radius: 9px;
          color: var(--accent);
          background: rgba(255, 255, 255, 0.04);
          font-size: 17px;
          position: relative;
          z-index: 1;
        }

        .recommendation-kpi span {
          display: block;
          color: #91a5be;
          font-size: 12px;
          text-transform: uppercase;
          font-weight: 700;
          letter-spacing: 0.45px;
          margin-bottom: 8px;
          position: relative;
          z-index: 1;
        }

        .recommendation-kpi strong {
          display: block;
          color: #f8fafc;
          font-size: 28px;
          line-height: 1.2;
          position: relative;
          z-index: 1;
        }

        .recommendation-kpi small {
          display: block;
          color: #7489a3;
          font-size: 12px;
          margin-top: 9px;
          position: relative;
          z-index: 1;
        }

        .recommended-actions-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 18px;
        }

        .recommended-actions-title h3 {
          margin: 0;
          font-size: 23px;
        }

        .recommended-actions-title span {
          color: #8293aa;
          font-size: 13px;
        }

        .recommendations-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .recommendation-card {
          position: relative;
          overflow: hidden;
          min-height: 270px;
          padding: 24px;
          border-radius: 14px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.95),
              rgba(7, 17, 31, 0.98)
            );
          display: flex;
          flex-direction: column;
        }

        .recommendation-card.priority-high {
          border-color: rgba(239, 68, 68, 0.22);
          box-shadow:
            inset 0 0 35px rgba(239, 68, 68, 0.025);
        }

        .recommendation-card.priority-medium {
          border-color: rgba(245, 158, 11, 0.2);
        }

        .recommendation-card.priority-low {
          border-color: rgba(59, 130, 246, 0.18);
        }

        .recommendation-card.featured {
          grid-column: 1 / -1;
          min-height: 240px;
        }

        .recommendation-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 20px;
        }

        .recommendation-category {
          display: block;
          margin-bottom: 10px;
          color: #8293aa;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.65px;
          font-weight: 700;
        }

        .recommendation-card-title h3 {
          margin: 0;
          font-size: 21px;
          line-height: 1.35;
        }

        .recommendation-badges {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }

        .priority-badge,
        .severity-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 6px 10px;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 750;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .priority-badge.high,
        .severity-badge.high {
          color: #fca5a5;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
        }

        .priority-badge.medium,
        .severity-badge.medium {
          color: #fde68a;
          background: rgba(245, 158, 11, 0.1);
          border: 1px solid rgba(245, 158, 11, 0.2);
        }

        .priority-badge.low {
          color: #93c5fd;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.2);
        }

        .severity-badge.normal {
          color: #86efac;
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.2);
        }

        .recommendation-reason {
          margin-bottom: 20px;
          color: #9aacc2;
          font-size: 14px;
          line-height: 1.65;
        }

        .recommended-action-box {
          padding: 17px 18px;
          margin-top: auto;
          border-radius: 10px;
          border: 1px solid rgba(34, 211, 238, 0.15);
          background:
            linear-gradient(
              120deg,
              rgba(8, 145, 178, 0.06),
              rgba(37, 99, 235, 0.035)
            );
        }

        .recommended-action-box span {
          display: block;
          margin-bottom: 7px;
          color: #22d3ee;
          font-size: 11px;
          text-transform: uppercase;
          font-weight: 750;
          letter-spacing: 0.55px;
        }

        .recommended-action-box strong {
          display: block;
          color: #dbeafe;
          font-size: 14px;
          line-height: 1.6;
        }

        .evidence-summary {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 18px;
        }

        .evidence-chip {
          padding: 8px 10px;
          border-radius: 8px;
          background: rgba(37, 99, 235, 0.045);
          border: 1px solid rgba(59, 130, 246, 0.09);
        }

        .evidence-chip span {
          display: block;
          color: #718096;
          font-size: 10px;
          margin-bottom: 4px;
        }

        .evidence-chip strong {
          display: block;
          color: #dbeafe;
          font-size: 11px;
        }

        .recommendation-note {
          margin-top: 24px;
          padding: 18px 20px;
          border-radius: 10px;
          border: 1px solid rgba(34, 211, 238, 0.13);
          background: rgba(8, 145, 178, 0.045);
          color: #8ea2b9;
          font-size: 13px;
          line-height: 1.7;
        }

        @media (max-width: 1100px) {
          .recommendations-kpis {
            grid-template-columns: 1fr;
          }

          .recommendations-list {
            grid-template-columns: 1fr;
          }

          .recommendation-card.featured {
            grid-column: auto;
          }
        }

        @media (max-width: 800px) {
          .recommendations-sidebar {
            display: none;
          }

          .recommendations-main {
            margin-left: 0;
            width: 100%;
          }

          .recommendations-header {
            padding: 0 20px;
          }

          .recommendations-content {
            padding: 26px 20px 40px;
          }
        }

        @media (max-width: 520px) {
          .recommendations-header h1 {
            font-size: 22px;
          }

          .recommendations-header p {
            display: none;
          }

          .recommendations-title h2 {
            font-size: 26px;
          }

          .recommendations-title p {
            font-size: 14px;
          }

          .recommendation-card-header {
            flex-direction: column;
          }

          .recommendation-badges {
            justify-content: flex-start;
          }
        }
      `}</style>

      <div className="recommendations-page">
        <aside className="recommendations-sidebar">
          <div className="recommendations-brand">
            <img
              src={egyteraLogo}
              alt="EgyTera Volt AI"
              className="recommendations-logo"
            />

            <div>
              <h2>EgyTera Volt AI</h2>
              <p>ENERGY INTELLIGENCE</p>
            </div>
          </div>

          <nav className="recommendations-nav">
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

        <main className="recommendations-main">
          <header className="recommendations-header">
            <div>
              <h1>Recommendations</h1>

              <p>
                Operational decision-support recommendations based on
                forecast and historical analysis
              </p>
            </div>

            <div className="recommendations-api-status">
              <span className="recommendations-api-dot" />
              API CONNECTED
            </div>
          </header>

          <div className="recommendations-content">
            <div className="recommendations-title">
              <h2>Operational Recommendations</h2>

              <p>
                Prioritized actions generated from forecast deviations,
                demand trends, peak conditions and historical baselines.
              </p>
            </div>

            {error && (
              <div className="recommendations-error">
                {error}
              </div>
            )}

            {loading ? (
              <div className="recommendations-loading">
                Generating recommendations...
              </div>
            ) : data ? (
              <>
                <section className="recommendations-kpis">
                  <div className="recommendation-kpi cyan">
                    <div className="recommendation-kpi-icon">
                      ↘
                    </div>

                    <span>Current Trend</span>

                    <strong
                      style={{
                        textTransform: 'capitalize',
                      }}
                    >
                      {data.summary.trend}
                    </strong>

                    <small>
                      Forecast directional signal
                    </small>
                  </div>

                  <div className="recommendation-kpi green">
                    <div className="recommendation-kpi-icon">
                      ≋
                    </div>

                    <span>Forecast vs History</span>

                    <strong>
                      {data.summary.difference_percent.toLocaleString(
                        undefined,
                        {
                          maximumFractionDigits: 2,
                        }
                      )}
                      %
                    </strong>

                    <small>
                      Compared with historical baseline
                    </small>
                  </div>

                  <div className="recommendation-kpi blue">
                    <div className="recommendation-kpi-icon">
                      ✦
                    </div>

                    <span>Recommendations Generated</span>

                    <strong>
                      {data.recommendation_count}
                    </strong>

                    <small>
                      {highPriorityCount} high-priority action
                      {highPriorityCount === 1 ? '' : 's'}
                    </small>
                  </div>
                </section>

                <div className="recommended-actions-title">
                  <h3>Recommended Actions</h3>

                  <span>
                    Prioritized decision-support actions
                  </span>
                </div>

                <section className="recommendations-list">
                  {data.recommendations.map(
                    (recommendation, index) => {
                      const priority =
                        priorityClass(
                          recommendation.priority
                        )

                      return (
                        <article
                          className={`recommendation-card priority-${priority} ${
                            index === 0 ? 'featured' : ''
                          }`}
                          key={`${recommendation.title}-${index}`}
                        >
                          <div className="recommendation-card-header">
                            <div className="recommendation-card-title">
                              <span className="recommendation-category">
                                {recommendation.category.replace(
                                  /_/g,
                                  ' '
                                )}
                              </span>

                              <h3>
                                {recommendation.title}
                              </h3>
                            </div>

                            <div className="recommendation-badges">
                              <span
                                className={`priority-badge ${priorityClass(
                                  recommendation.priority
                                )}`}
                              >
                                {recommendation.priority} priority
                              </span>

                              <span
                                className={`severity-badge ${severityClass(
                                  recommendation.severity
                                )}`}
                              >
                                {recommendation.severity}
                              </span>
                            </div>
                          </div>

                          <p className="recommendation-reason">
                            {recommendation.reason}
                          </p>

                          <div className="recommended-action-box">
                            <span>Recommended Action</span>

                            <strong>
                              {recommendation.action}
                            </strong>
                          </div>

                          <div className="evidence-summary">
                            {Object.entries(
                              recommendation.evidence || {}
                            ).map(([key, value]) => (
                              <div
                                className="evidence-chip"
                                key={key}
                              >
                                <span>
                                  {formatEvidenceKey(key)}
                                </span>

                                <strong>
                                  {formatEvidenceValue(
                                    key,
                                    value
                                  )}
                                </strong>
                              </div>
                            ))}
                          </div>
                        </article>
                      )
                    }
                  )}
                </section>

                <div className="recommendation-note">
                  {data.note}
                </div>
              </>
            ) : null}
          </div>
        </main>
      </div>
    </>
  )
}

export default Recommendations