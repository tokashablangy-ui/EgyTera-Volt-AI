import { useEffect, useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { useNavigate } from 'react-router-dom'
import egyteraLogo from '../assets/egytera-logo.png'
import API_BASE_URL from '../api'

function BusinessInsights() {
  const navigate = useNavigate()

  const [insights, setInsights] = useState(null)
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
      active: true,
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

  useEffect(() => {
    const loadInsights = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
  `${API_BASE_URL}/api/insights/business`,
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

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.detail || 'Failed to load business insights'
          )
        }

        setInsights(data)
      } catch (err) {
        console.error('Business insights error:', err)

        setError(
          err.message ||
            'Unable to load business insights. Please check the API.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadInsights()
  }, [])

  const formatNumber = (value) => {
    if (value === null || value === undefined) {
      return '—'
    }

    return Number(value).toLocaleString(undefined, {
      maximumFractionDigits: 2,
    })
  }

  const severityClass = (severity) => {
    if (!severity) return 'normal'
    return String(severity).toLowerCase()
  }

  const comparisonData = useMemo(() => {
    if (!insights) {
      return []
    }

    return [
      {
        name: 'Average',
        Forecast: Number(
          insights.overall_load.forecast_average_mw
        ),
        Historical: Number(
          insights.overall_load.historical_average_mw
        ),
      },
      {
        name: 'Peak',
        Forecast: Number(
          insights.peak.forecast_load_mw
        ),
        Historical: Number(
          insights.peak.historical_baseline_mw
        ),
      },
      {
        name: 'Minimum',
        Forecast: Number(
          insights.minimum.forecast_load_mw
        ),
        Historical: Number(
          insights.minimum.historical_baseline_mw
        ),
      },
    ]
  }, [insights])

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .insights-page {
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

        .insights-sidebar {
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

        .insights-brand {
          min-height: 100px;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 18px 22px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
        }

        .insights-logo {
          width: 54px;
          height: 54px;
          object-fit: contain;
          filter:
            drop-shadow(
              0 0 10px rgba(34, 211, 238, 0.28)
            );
        }

        .insights-brand h2 {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
        }

        .insights-brand p {
          margin: 5px 0 0;
          font-size: 11px;
          color: #6f8097;
          letter-spacing: 0.8px;
        }

        .insights-nav {
          padding: 24px 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }

        .insights-nav button {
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

        .insights-nav button:hover {
          color: #d7e4f7;
          background: rgba(37, 99, 235, 0.06);
        }

        .insights-nav button.active {
          color: #8db6ff;
          background: rgba(37, 99, 235, 0.12);
          border-color: rgba(59, 130, 246, 0.18);
        }

        .insights-main {
          margin-left: 270px;
          width: calc(100% - 270px);
          min-width: 0;
        }

        .insights-header {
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

        .insights-header h1 {
          margin: 0;
          font-size: 30px;
          font-weight: 750;
        }

        .insights-header p {
          margin: 7px 0 0;
          color: #8293aa;
          font-size: 14px;
        }

        .insights-api-status {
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

        .insights-api-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: currentColor;
          box-shadow: 0 0 10px currentColor;
        }

        .insights-content {
          width: 100%;
          padding: 34px 40px 55px;
        }

        .insights-title {
          margin-bottom: 26px;
        }

        .insights-title h2 {
          margin: 0 0 8px;
          font-size: 32px;
        }

        .insights-title p {
          margin: 0;
          color: #8293aa;
          font-size: 15px;
        }

        .insights-error {
          padding: 15px 16px;
          margin-bottom: 20px;
          border-radius: 10px;
          border: 1px solid rgba(239, 68, 68, 0.25);
          background: rgba(239, 68, 68, 0.06);
          color: #fca5a5;
          font-size: 14px;
        }

        .insights-loading {
          min-height: 400px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #8293aa;
          font-size: 15px;
        }

        .insights-kpi-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 24px;
        }

        .insight-kpi {
          position: relative;
          overflow: hidden;
          min-height: 160px;
          padding: 22px 20px;
          border-radius: 12px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.98)
            );
        }

        .insight-kpi::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: var(--accent);
        }

        .insight-kpi::after {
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

        .insight-kpi.cyan {
          --accent: #22d3ee;
          --glow: rgba(34, 211, 238, 0.12);
        }

        .insight-kpi.purple {
          --accent: #a78bfa;
          --glow: rgba(167, 139, 250, 0.12);
        }

        .insight-kpi.green {
          --accent: #34d399;
          --glow: rgba(52, 211, 153, 0.12);
        }

        .insight-kpi.red {
          --accent: #fb7185;
          --glow: rgba(251, 113, 133, 0.12);
        }

        .insight-kpi-icon {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
          border-radius: 9px;
          color: var(--accent);
          background: rgba(255, 255, 255, 0.04);
          font-size: 16px;
          position: relative;
          z-index: 1;
        }

        .insight-kpi-label {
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

        .insight-kpi-value {
          display: block;
          color: #f8fafc;
          font-size: 24px;
          line-height: 1.25;
          font-weight: 750;
          position: relative;
          z-index: 1;
        }

        .insight-kpi-note {
          display: block;
          margin-top: 8px;
          color: #7489a3;
          font-size: 12px;
          position: relative;
          z-index: 1;
        }

        .insights-chart-card {
          width: 100%;
          position: relative;
          overflow: hidden;
          margin-bottom: 26px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          border-radius: 14px;
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.98)
            );
        }

        .insights-chart-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background:
            linear-gradient(
              90deg,
              #22d3ee,
              #a78bfa
            );
        }

        .insights-chart-header {
          min-height: 76px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.09);
        }

        .insights-chart-header h3 {
          margin: 0;
          font-size: 20px;
        }

        .insights-chart-header p {
          margin: 5px 0 0;
          color: #7489a3;
          font-size: 12px;
        }

        .insights-chart-legend {
          display: flex;
          gap: 18px;
          color: #8293aa;
          font-size: 12px;
        }

        .insights-chart-legend span {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .legend-dot.forecast {
          background: #22d3ee;
        }

        .legend-dot.historical {
          background: #a78bfa;
        }

        .insights-chart {
          width: 100%;
          height: 390px;
          padding: 28px 24px 18px;
        }

        .business-section-title {
          display: flex;
          align-items: center;
          gap: 11px;
          margin: 0 0 18px;
        }

        .business-section-title span {
          color: #60a5fa;
          font-size: 20px;
        }

        .business-section-title h3 {
          margin: 0;
          font-size: 22px;
        }

        .business-insight-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 26px;
        }

        .business-insight-card {
          position: relative;
          min-height: 220px;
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

        .business-insight-card.featured {
          border-color: rgba(34, 211, 238, 0.25);
          box-shadow:
            inset 0 0 30px rgba(34, 211, 238, 0.025);
        }

        .business-card-header {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          align-items: flex-start;
          margin-bottom: 16px;
        }

        .business-card-heading {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .business-card-heading span {
          color: var(--card-accent);
          font-size: 18px;
        }

        .business-card-heading h4 {
          margin: 0;
          font-size: 17px;
        }

        .business-insight-card.cyan {
          --card-accent: #22d3ee;
        }

        .business-insight-card.green {
          --card-accent: #34d399;
        }

        .business-insight-card.red {
          --card-accent: #fb7185;
        }

        .business-insight-card.blue {
          --card-accent: #60a5fa;
        }

        .business-insight-card.purple {
          --card-accent: #a78bfa;
        }

        .business-insight-card p {
          margin: 0;
          color: #9aacc2;
          font-size: 14px;
          line-height: 1.65;
        }

        .business-card-metric {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding-top: 16px;
          margin-top: 18px;
          border-top: 1px solid rgba(148, 163, 184, 0.08);
        }

        .business-card-metric span {
          color: #718096;
          font-size: 12px;
        }

        .business-card-metric strong {
          color: #f8fafc;
          font-size: 14px;
        }

        .severity-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 5px 10px;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 750;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .severity-badge.normal {
          color: #86efac;
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.2);
        }

        .severity-badge.medium {
          color: #fde68a;
          background: rgba(245, 158, 11, 0.1);
          border: 1px solid rgba(245, 158, 11, 0.2);
        }

        .severity-badge.high {
          color: #fca5a5;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
        }

        .executive-insight-card {
          width: 100%;
          padding: 24px;
          border-radius: 14px;
          border: 1px solid rgba(34, 211, 238, 0.18);
          background:
            linear-gradient(
              120deg,
              rgba(13, 31, 56, 0.98),
              rgba(8, 24, 44, 0.95)
            );
        }

        .executive-insight-card h3 {
          margin: 0 0 20px;
          font-size: 20px;
        }

        .executive-summary-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .executive-summary-box {
          padding: 18px;
          border-radius: 10px;
          background: rgba(37, 99, 235, 0.05);
          border: 1px solid rgba(59, 130, 246, 0.12);
        }

        .executive-summary-box strong {
          display: block;
          margin-bottom: 8px;
          color: #c7ddff;
          font-size: 14px;
        }

        .executive-summary-box span {
          color: #91a5be;
          font-size: 13px;
          line-height: 1.65;
        }

        @media (max-width: 1200px) {
          .insights-kpi-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .business-insight-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .executive-summary-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 800px) {
          .insights-sidebar {
            display: none;
          }

          .insights-main {
            margin-left: 0;
            width: 100%;
          }

          .insights-header {
            padding: 0 20px;
          }

          .insights-content {
            padding: 26px 20px 40px;
          }

          .insights-kpi-grid,
          .business-insight-grid {
            grid-template-columns: 1fr;
          }

          .insights-chart-legend {
            display: none;
          }
        }

        @media (max-width: 520px) {
          .insights-header h1 {
            font-size: 22px;
          }

          .insights-header p {
            display: none;
          }

          .insights-title h2 {
            font-size: 26px;
          }

          .insights-title p {
            font-size: 14px;
          }

          .insights-chart {
            height: 300px;
            padding-left: 8px;
            padding-right: 8px;
          }
        }
      `}</style>

      <div className="insights-page">
        <aside className="insights-sidebar">
          <div className="insights-brand">
            <img
              src={egyteraLogo}
              alt="EgyTera Volt AI"
              className="insights-logo"
            />

            <div>
              <h2>EgyTera Volt AI</h2>
              <p>ENERGY INTELLIGENCE</p>
            </div>
          </div>

          <nav className="insights-nav">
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

        <main className="insights-main">
          <header className="insights-header">
            <div>
              <h1>Business Insights</h1>

              <p>
                Convert forecast outputs into structured operational
                intelligence
              </p>
            </div>

            <div className="insights-api-status">
              <span className="insights-api-dot" />
              API CONNECTED
            </div>
          </header>

          <div className="insights-content">
            <div className="insights-title">
              <h2>Forecast Business Intelligence</h2>

              <p>
                Analyze demand direction, forecast peaks, deviations
                and abnormal load behavior across the next 168 hours.
              </p>
            </div>

            {error && (
              <div className="insights-error">
                {error}
              </div>
            )}

            {loading ? (
              <div className="insights-loading">
                Loading business insights...
              </div>
            ) : insights ? (
              <>
                <section className="insights-kpi-grid">
                  <div className="insight-kpi cyan">
                    <div className="insight-kpi-icon">
                      ↗
                    </div>

                    <span className="insight-kpi-label">
                      Forecast Average
                    </span>

                    <strong className="insight-kpi-value">
                      {formatNumber(
                        insights.overall_load.forecast_average_mw
                      )}{' '}
                      MW
                    </strong>

                    <span className="insight-kpi-note">
                      Predicted average demand
                    </span>
                  </div>

                  <div className="insight-kpi purple">
                    <div className="insight-kpi-icon">
                      ◷
                    </div>

                    <span className="insight-kpi-label">
                      Historical Average
                    </span>

                    <strong className="insight-kpi-value">
                      {formatNumber(
                        insights.overall_load.historical_average_mw
                      )}{' '}
                      MW
                    </strong>

                    <span className="insight-kpi-note">
                      Historical baseline
                    </span>
                  </div>

                  <div className="insight-kpi green">
                    <div className="insight-kpi-icon">
                      ↘
                    </div>

                    <span className="insight-kpi-label">
                      Forecast Difference
                    </span>

                    <strong className="insight-kpi-value">
                      {formatNumber(
                        insights.overall_load.difference_percent
                      )}
                      %
                    </strong>

                    <span className="insight-kpi-note">
                      {insights.overall_load.direction}
                    </span>
                  </div>

                  <div className="insight-kpi red">
                    <div className="insight-kpi-icon">
                      !
                    </div>

                    <span className="insight-kpi-label">
                      Abnormal Hours
                    </span>

                    <strong className="insight-kpi-value">
                      {
                        insights.abnormal_patterns
                          .hours_above_10_percent_deviation
                      }
                    </strong>

                    <span className="insight-kpi-note">
                      Hours above 10% deviation
                    </span>
                  </div>
                </section>

                <section className="insights-chart-card">
                  <div className="insights-chart-header">
                    <div>
                      <h3>
                        Forecast vs Historical Baseline
                      </h3>

                      <p>
                        Comparison across average, peak and
                        minimum electricity demand.
                      </p>
                    </div>

                    <div className="insights-chart-legend">
                      <span>
                        <i className="legend-dot forecast" />
                        Forecast
                      </span>

                      <span>
                        <i className="legend-dot historical" />
                        Historical
                      </span>
                    </div>
                  </div>

                  <div className="insights-chart">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <BarChart
                        data={comparisonData}
                        margin={{
                          top: 10,
                          right: 20,
                          left: 10,
                          bottom: 5,
                        }}
                        barCategoryGap="28%"
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(148, 163, 184, 0.10)"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="name"
                          stroke="#7187a3"
                          tick={{
                            fill: '#91a5be',
                            fontSize: 13,
                          }}
                          tickLine={false}
                          axisLine={false}
                        />

                        <YAxis
                          stroke="#7187a3"
                          tick={{
                            fill: '#91a5be',
                            fontSize: 13,
                          }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) =>
                            `${Math.round(value / 1000)}k`
                          }
                        />

                        <Tooltip
                          formatter={(value) => [
                            `${Number(value).toLocaleString(
                              undefined,
                              {
                                maximumFractionDigits: 2,
                              }
                            )} MW`,
                          ]}
                          contentStyle={{
                            background: '#081322',
                            border:
                              '1px solid rgba(59, 130, 246, 0.25)',
                            borderRadius: '10px',
                            color: '#f8fafc',
                            fontSize: '14px',
                            boxShadow:
                              '0 14px 35px rgba(0, 0, 0, 0.35)',
                          }}
                        />

                        <Legend wrapperStyle={{ display: 'none' }} />

                        <Bar
                          dataKey="Forecast"
                          fill="#22d3ee"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={85}
                        />

                        <Bar
                          dataKey="Historical"
                          fill="#a78bfa"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={85}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>

                <div className="business-section-title">
                  <span>✦</span>
                  <h3>Business Insights</h3>
                </div>

                <section className="business-insight-grid">
                  <div className="business-insight-card cyan">
                    <div className="business-card-header">
                      <div className="business-card-heading">
                        <span>↘</span>
                        <h4>Demand Trend</h4>
                      </div>

                      <span className="severity-badge medium">
                        {insights.trend.direction}
                      </span>
                    </div>

                    <p>
                      Forecast demand moves from{' '}
                      {formatNumber(
                        insights.trend
                          .first_period_average_mw
                      )}{' '}
                      MW to{' '}
                      {formatNumber(
                        insights.trend
                          .last_period_average_mw
                      )}{' '}
                      MW across the forecast period.
                    </p>

                    <div className="business-card-metric">
                      <span>Change</span>
                      <strong>
                        {formatNumber(
                          insights.trend.change_percent
                        )}
                        %
                      </strong>
                    </div>
                  </div>

                  <div className="business-insight-card green">
                    <div className="business-card-header">
                      <div className="business-card-heading">
                        <span>≋</span>
                        <h4>Historical Deviation</h4>
                      </div>

                      <span
                        className={`severity-badge ${severityClass(
                          insights.overall_load.severity
                        )}`}
                      >
                        {insights.overall_load.severity}
                      </span>
                    </div>

                    <p>
                      Forecast average differs from the historical
                      baseline by{' '}
                      {formatNumber(
                        insights.overall_load.difference_mw
                      )}{' '}
                      MW, representing a{' '}
                      {Math.abs(
                        Number(
                          insights.overall_load
                            .difference_percent
                        )
                      ).toFixed(2)}
                      % {insights.overall_load.direction}.
                    </p>

                    <div className="business-card-metric">
                      <span>Difference</span>
                      <strong>
                        {formatNumber(
                          insights.overall_load
                            .difference_percent
                        )}
                        %
                      </strong>
                    </div>
                  </div>

                  <div className="business-insight-card red">
                    <div className="business-card-header">
                      <div className="business-card-heading">
                        <span>△</span>
                        <h4>Peak Behavior</h4>
                      </div>

                      <span
                        className={`severity-badge ${severityClass(
                          insights.peak.severity
                        )}`}
                      >
                        {insights.peak.severity}
                      </span>
                    </div>

                    <p>
                      The predicted peak reaches{' '}
                      {formatNumber(
                        insights.peak.forecast_load_mw
                      )}{' '}
                      MW compared with a historical baseline of{' '}
                      {formatNumber(
                        insights.peak
                          .historical_baseline_mw
                      )}{' '}
                      MW.
                    </p>

                    <div className="business-card-metric">
                      <span>Peak Time</span>

                      <strong>
                        {new Date(
                          insights.peak.datetime
                        ).toLocaleString()}
                      </strong>
                    </div>
                  </div>

                  <div className="business-insight-card blue">
                    <div className="business-card-header">
                      <div className="business-card-heading">
                        <span>⊙</span>
                        <h4>Minimum Load Behavior</h4>
                      </div>

                      <span
                        className={`severity-badge ${severityClass(
                          insights.minimum.severity
                        )}`}
                      >
                        {insights.minimum.severity}
                      </span>
                    </div>

                    <p>
                      Minimum expected demand is{' '}
                      {formatNumber(
                        insights.minimum.forecast_load_mw
                      )}{' '}
                      MW, which is{' '}
                      {Math.abs(
                        Number(
                          insights.minimum.difference_percent
                        )
                      ).toFixed(2)}
                      % different from the historical baseline.
                    </p>

                    <div className="business-card-metric">
                      <span>Minimum Time</span>

                      <strong>
                        {new Date(
                          insights.minimum.datetime
                        ).toLocaleString()}
                      </strong>
                    </div>
                  </div>

                  <div className="business-insight-card purple featured">
                    <div className="business-card-header">
                      <div className="business-card-heading">
                        <span>⌁</span>
                        <h4>Anomaly Observation</h4>
                      </div>

                      <span
                        className={`severity-badge ${severityClass(
                          insights.abnormal_patterns
                            .overall_severity
                        )}`}
                      >
                        {
                          insights.abnormal_patterns
                            .overall_severity
                        }
                      </span>
                    </div>

                    <p>
                      {
                        insights.abnormal_patterns
                          .hours_above_10_percent_deviation
                      }{' '}
                      forecast hours exceed 10% deviation from
                      historical behavior. The maximum absolute
                      deviation reaches{' '}
                      {formatNumber(
                        insights.abnormal_patterns
                          .maximum_absolute_deviation_percent
                      )}
                      %.
                    </p>

                    <div className="business-card-metric">
                      <span>Forecast Hours Affected</span>

                      <strong>
                        {formatNumber(
                          insights.abnormal_patterns
                            .percentage_of_forecast_hours
                        )}
                        %
                      </strong>
                    </div>
                  </div>
                </section>

                <section className="executive-insight-card">
                  <h3>Executive Interpretation</h3>

                  <div className="executive-summary-grid">
                    <div className="executive-summary-box">
                      <strong>Overall Demand</strong>

                      <span>
                        Forecast average demand is{' '}
                        {formatNumber(
                          insights.overall_load
                            .forecast_average_mw
                        )}{' '}
                        MW compared with a historical average
                        of{' '}
                        {formatNumber(
                          insights.overall_load
                            .historical_average_mw
                        )}{' '}
                        MW.
                      </span>
                    </div>

                    <div className="executive-summary-box">
                      <strong>Trend Signal</strong>

                      <span>
                        The forecast trend is{' '}
                        {insights.trend.direction}, with a{' '}
                        {Math.abs(
                          Number(
                            insights.trend.change_percent
                          )
                        ).toFixed(2)}
                        % change between the first and last
                        forecast periods.
                      </span>
                    </div>

                    <div className="executive-summary-box">
                      <strong>Deviation Risk</strong>

                      <span>
                        {
                          insights.abnormal_patterns
                            .hours_above_10_percent_deviation
                        }{' '}
                        hours exceed the 10% deviation threshold,
                        with overall severity classified as{' '}
                        {
                          insights.abnormal_patterns
                            .overall_severity
                        }
                        .
                      </span>
                    </div>
                  </div>
                </section>
              </>
            ) : null}
          </div>
        </main>
      </div>
    </>
  )
}

export default BusinessInsights