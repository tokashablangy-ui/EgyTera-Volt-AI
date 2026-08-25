import { useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useNavigate } from 'react-router-dom'
import egyteraLogo from '../assets/egytera-logo.png'
import API_BASE_URL from '../api'

function Dashboard() {
  const navigate = useNavigate()

  const [overview, setOverview] = useState(null)
  const [apiError, setApiError] = useState(false)
  const [hourlyData, setHourlyData] = useState([])
  const [peakHours, setPeakHours] = useState([])
  const [peakDays, setPeakDays] = useState([])
  const [businessInsights, setBusinessInsights] = useState(null)

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/dashboard/overview`
        )

        if (!response.ok) {
          throw new Error('Failed to load dashboard overview')
        }

        const data = await response.json()

        setOverview(data)
        setApiError(false)
      } catch (error) {
        console.error(error)
        setApiError(true)
      }
    }

    loadOverview()
  }, [])

  useEffect(() => {
    const loadHourlyData = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/dashboard/hourly`
        )

        if (!response.ok) {
          throw new Error('Failed to load hourly data')
        }

        const result = await response.json()

        setHourlyData(result.data || [])
      } catch (error) {
        console.error('Hourly data error:', error)
      }
    }

    loadHourlyData()
  }, [])

  useEffect(() => {
    const loadPeakHours = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/dashboard/peak-hours`
        )

        if (!response.ok) {
          throw new Error('Failed to load peak hours')
        }

        const result = await response.json()

        setPeakHours(result.data || [])
      } catch (error) {
        console.error('Peak hours error:', error)
      }
    }

    loadPeakHours()
  }, [])

  useEffect(() => {
    const loadPeakDays = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/dashboard/peak-days`
        )

        if (!response.ok) {
          throw new Error('Failed to load peak days')
        }

        const result = await response.json()

        setPeakDays(result.data || [])
      } catch (error) {
        console.error('Peak days error:', error)
      }
    }

    loadPeakDays()
  }, [])

  useEffect(() => {
    const loadBusinessInsights = async () => {
      try {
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

        if (!response.ok) {
          throw new Error('Failed to load business insights')
        }

        const result = await response.json()

        setBusinessInsights(result)
      } catch (error) {
        console.error('Business insights error:', error)
      }
    }

    loadBusinessInsights()
  }, [])

  const menuItems = [
    {
      icon: '⌂',
      label: 'Executive Overview',
      path: '/dashboard',
      active: true,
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
    },
  ]

  const handleLogout = () => {
    navigate('/')
  }

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .dashboard-page {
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

        .dashboard-sidebar {
          width: 270px;
          min-height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          display: flex;
          flex-direction: column;
          background: #081322;
          border-right: 1px solid rgba(148, 163, 184, 0.12);
          z-index: 20;
        }

        .sidebar-brand {
          min-height: 92px;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 18px 22px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
        }

        .sidebar-logo {
          width: 50px;
          height: 50px;
          object-fit: contain;
          filter: drop-shadow(
            0 0 10px rgba(34, 211, 238, 0.28)
          );
        }

        .sidebar-brand-text h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
          color: #f8fafc;
        }

        .sidebar-brand-text p {
          margin: 4px 0 0;
          font-size: 10px;
          color: #6f8097;
          letter-spacing: 0.8px;
        }

        .sidebar-nav {
          padding: 24px 14px;
          display: flex;
          flex-direction: column;
          gap: 7px;
          flex: 1;
        }

        .nav-item {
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
          font-size: 14px;
          text-align: left;
          transition: 0.2s ease;
          cursor: pointer;
        }

        .nav-item:hover {
          color: #d7e4f7;
          background: rgba(37, 99, 235, 0.06);
        }

        .nav-item.active {
          color: #8db6ff;
          border-color: rgba(59, 130, 246, 0.18);
          background:
            linear-gradient(
              90deg,
              rgba(37, 99, 235, 0.15),
              rgba(37, 99, 235, 0.04)
            );
        }

        .nav-icon {
          width: 27px;
          height: 27px;
          display: grid;
          place-items: center;
          border-radius: 7px;
          font-size: 16px;
        }

        .nav-item.active .nav-icon {
          background: rgba(37, 99, 235, 0.15);
          color: #38d9ff;
        }

        .sidebar-footer {
          padding: 16px 14px 22px;
          border-top: 1px solid rgba(148, 163, 184, 0.1);
        }

        .system-status {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 14px;
          margin-bottom: 10px;
          color: #8fa1b8;
          font-size: 12px;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #22c55e;
          box-shadow:
            0 0 9px rgba(34, 197, 94, 0.7);
        }

        .logout-button {
          width: 100%;
          min-height: 44px;
          border-radius: 8px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          background: rgba(15, 23, 42, 0.45);
          color: #8fa1b8;
          cursor: pointer;
        }

        .logout-button:hover {
          color: white;
          border-color: rgba(59, 130, 246, 0.4);
        }

        .dashboard-main {
          flex: 1;
          margin-left: 270px;
          min-width: 0;
        }

        .dashboard-header {
          height: 92px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 34px;
          border-bottom:
            1px solid rgba(148, 163, 184, 0.1);
          background: rgba(7, 17, 31, 0.82);
          backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .header-title h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 650;
        }

        .header-title p {
          margin: 6px 0 0;
          color: #718096;
          font-size: 12px;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .api-status {
          padding: 9px 14px;
          border-radius: 999px;
          border:
            1px solid rgba(34, 211, 238, 0.2);
          color: #70d7e8;
          background: rgba(8, 145, 178, 0.06);
          font-size: 12px;
          font-weight: 600;
        }

        .profile-button {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          border:
            1px solid rgba(59, 130, 246, 0.35);
          background: #0c1a2c;
          color: #94b9ff;
          font-weight: 700;
        }

        .dashboard-content {
          padding: 30px 34px 45px;
        }

        .welcome-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-bottom: 25px;
        }

        .welcome-row h2 {
          margin: 0 0 7px;
          font-size: 27px;
          font-weight: 650;
        }

        .welcome-row p {
          margin: 0;
          color: #718096;
          font-size: 13px;
        }

        .data-source-badge {
          padding: 10px 14px;
          border:
            1px solid rgba(148, 163, 184, 0.14);
          border-radius: 8px;
          color: #8190a5;
          font-size: 12px;
          background: rgba(8, 19, 34, 0.55);
        }

        .kpi-grid {
          display: grid;
          grid-template-columns:
            repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 20px;
        }

        .kpi-card {
          position: relative;
          overflow: hidden;
          min-height: 145px;
          padding: 20px;
          border-radius: 10px;
          border:
            1px solid rgba(148, 163, 184, 0.13);
          background:
            linear-gradient(
              145deg,
              rgba(12, 27, 47, 0.96),
              rgba(7, 17, 31, 0.96)
            );
        }

        .kpi-card::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          width: 3px;
          height: 100%;
          background:
            linear-gradient(#22d3ee, #2563eb);
        }

        .kpi-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .kpi-label {
          color: #8796aa;
          font-size: 12px;
          text-transform: uppercase;
          font-weight: 650;
          letter-spacing: 0.45px;
        }

        .kpi-icon {
          color: #3dd9f5;
          font-size: 19px;
        }

        .kpi-value {
          color: #dbeafe;
          font-size: 27px;
          font-weight: 650;
        }

        .kpi-value.loading {
          color: #53647a;
          font-size: 18px;
        }

        .kpi-note {
          margin-top: 10px;
          color: #586a80;
          font-size: 11px;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns:
            minmax(0, 1.9fr)
            minmax(290px, 0.8fr);
          gap: 20px;
        }

        .dashboard-card {
          border:
            1px solid rgba(148, 163, 184, 0.13);
          border-radius: 10px;
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.9),
              rgba(7, 17, 31, 0.94)
            );
          overflow: hidden;
        }

        .card-header {
          min-height: 67px;
          padding: 0 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom:
            1px solid rgba(148, 163, 184, 0.09);
        }

        .card-header h3 {
          margin: 0;
          font-size: 15px;
          font-weight: 600;
        }

        .card-header span {
          color: #65778e;
          font-size: 11px;
        }

        .chart-area {
          height: 325px;
          padding: 25px;
        }

        .insights-list {
          padding: 10px 20px 18px;
        }

        .insight-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 17px 0;
          border-bottom:
            1px solid rgba(148, 163, 184, 0.08);
        }

        .insight-item:last-child {
          border-bottom: 0;
        }

        .insight-icon {
          width: 31px;
          height: 31px;
          flex: 0 0 31px;
          display: grid;
          place-items: center;
          border-radius: 8px;
          background: rgba(37, 99, 235, 0.1);
          color: #55b8ff;
        }

        .insight-text strong {
          display: block;
          color: #b8c7da;
          font-size: 12px;
          margin-bottom: 5px;
        }

        .insight-text span {
          display: block;
          color: #62748b;
          font-size: 11px;
          line-height: 1.5;
        }

        .bottom-grid {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 20px;
          margin-top: 20px;
        }

        .mini-card-content {
          min-height: 180px;
          padding: 22px;
        }

        .empty-data {
          min-height: 135px;
          border:
            1px dashed rgba(148, 163, 184, 0.13);
          border-radius: 8px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          color: #5e7087;
        }

        @media (max-width: 1180px) {
          .kpi-grid {
            grid-template-columns:
              repeat(2, 1fr);
          }

          .dashboard-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 800px) {
          .dashboard-sidebar {
            display: none;
          }

          .dashboard-main {
            margin-left: 0;
          }

          .dashboard-header {
            padding: 0 18px;
          }

          .dashboard-content {
            padding: 24px 18px;
          }

          .kpi-grid,
          .bottom-grid {
            grid-template-columns: 1fr;
          }

          .welcome-row {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      <div className="dashboard-page">
        <aside className="dashboard-sidebar">
          <div className="sidebar-brand">
            <img
              src={egyteraLogo}
              alt="EgyTera Volt AI"
              className="sidebar-logo"
            />

            <div className="sidebar-brand-text">
              <h2>EgyTera Volt AI</h2>
              <p>ENERGY INTELLIGENCE</p>
            </div>
          </div>

          <nav className="sidebar-nav">
            {menuItems.map((item) => (
              <button
                type="button"
                className={`nav-item ${
                  item.active ? 'active' : ''
                }`}
                key={item.label}
                onClick={() => {
                  if (item.path) {
                    navigate(item.path)
                  }
                }}
              >
                <span className="nav-icon">
                  {item.icon}
                </span>

                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="system-status">
              <span className="status-dot"></span>
              <span>
                {apiError
                  ? 'API Connection Error'
                  : 'System Interface Ready'}
              </span>
            </div>

            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </div>
        </aside>

        <div className="dashboard-main">
          <header className="dashboard-header">
            <div className="header-title">
              <h1>Executive Overview</h1>
              <p>
                Electricity demand analytics and intelligent
                decision support
              </p>
            </div>

            <div className="header-actions">
              <div className="api-status">
                {apiError
                  ? 'API ERROR'
                  : 'API CONNECTED'}
              </div>

              <div className="profile-button">
                EV
              </div>
            </div>
          </header>

          <div className="dashboard-content">
            <div className="welcome-row">
              <div>
                <h2>
                  Energy Intelligence Overview
                </h2>

                <p>
                  Monitor electricity demand patterns,
                  forecasting outputs and
                  decision-support insights.
                </p>
              </div>

              <div className="data-source-badge">
                PJME Electricity Load Dataset
              </div>
            </div>

            <section className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-header">
                  <span className="kpi-label">
                    Average Load
                  </span>
                  <span className="kpi-icon">
                    ⌁
                  </span>
                </div>

                <div className="kpi-value">
                  {overview
                    ? `${overview.average_load_mw.toLocaleString()} MW`
                    : 'Loading...'}
                </div>

                <div className="kpi-note">
                  Electricity demand in MW
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-header">
                  <span className="kpi-label">
                    Peak Load
                  </span>
                  <span className="kpi-icon">
                    ↗
                  </span>
                </div>

                <div className="kpi-value">
                  {overview
                    ? `${overview.maximum_load_mw.toLocaleString()} MW`
                    : 'Loading...'}
                </div>

                <div className="kpi-note">
                  Maximum recorded demand
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-header">
                  <span className="kpi-label">
                    Minimum Load
                  </span>
                  <span className="kpi-icon">
                    ↘
                  </span>
                </div>

                <div className="kpi-value">
                  {overview
                    ? `${overview.minimum_load_mw.toLocaleString()} MW`
                    : 'Loading...'}
                </div>

                <div className="kpi-note">
                  Minimum recorded demand
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-header">
                  <span className="kpi-label">
                    Data Coverage
                  </span>
                  <span className="kpi-icon">
                    ◫
                  </span>
                </div>

                <div className="kpi-value">
                  {overview
                    ? `${new Date(
                        overview.start_date
                      ).getFullYear()} - ${new Date(
                        overview.end_date
                      ).getFullYear()}`
                    : 'Loading...'}
                </div>

                <div className="kpi-note">
                  Historical dataset coverage
                </div>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="dashboard-card">
                <div className="card-header">
                  <h3>
                    Electricity Demand Trend
                  </h3>
                  <span>
                    Historical Load • MW
                  </span>
                </div>

                <div className="chart-area">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >
                    <LineChart data={hourlyData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(148, 163, 184, 0.10)"
                      />

                      <XAxis
                        dataKey="Hour"
                        stroke="#64748b"
                        tick={{
                          fill: '#64748b',
                          fontSize: 11,
                        }}
                      />

                      <YAxis
                        stroke="#64748b"
                        tick={{
                          fill: '#64748b',
                          fontSize: 11,
                        }}
                        tickFormatter={(value) =>
                          `${Math.round(
                            value / 1000
                          )}k`
                        }
                      />

                      <Tooltip
                        formatter={(value) => [
                          `${Number(
                            value
                          ).toLocaleString(
                            undefined,
                            {
                              maximumFractionDigits: 2,
                            }
                          )} MW`,
                          'Average Load',
                        ]}
                        labelFormatter={(hour) =>
                          `Hour ${hour}:00`
                        }
                        contentStyle={{
                          background: '#081322',
                          border:
                            '1px solid rgba(59, 130, 246, 0.25)',
                          borderRadius: '8px',
                          color: '#f8fafc',
                        }}
                      />

                      <Line
                        type="monotone"
                        dataKey="PJME_MW"
                        stroke="#22d3ee"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="dashboard-card">
                <div className="card-header">
                  <h3>Key Intelligence</h3>
                  <span>Decision Support</span>
                </div>

                <div className="insights-list">
                  {businessInsights ? (
                    <>
                      <div className="insight-item">
                        <div className="insight-icon">
                          ⌁
                        </div>

                        <div className="insight-text">
                          <strong>
                            Demand Trend
                          </strong>

                          <span>
                            Forecast demand is{' '}
                            {
                              businessInsights
                                .trend.direction
                            }{' '}
                            with a{' '}
                            {Math.abs(
                              businessInsights
                                .trend
                                .change_percent
                            ).toFixed(2)}
                            % change across the
                            forecast period.
                          </span>
                        </div>
                      </div>

                      <div className="insight-item">
                        <div className="insight-icon">
                          ↗
                        </div>

                        <div className="insight-text">
                          <strong>
                            Forecast Peak
                          </strong>

                          <span>
                            Peak demand is{' '}
                            {businessInsights.peak.forecast_load_mw.toLocaleString()}{' '}
                            MW at{' '}
                            {new Date(
                              businessInsights
                                .peak.datetime
                            ).toLocaleString()}
                            .
                          </span>
                        </div>
                      </div>

                      <div className="insight-item">
                        <div className="insight-icon">
                          ↘
                        </div>

                        <div className="insight-text">
                          <strong>
                            Forecast Minimum
                          </strong>

                          <span>
                            Minimum demand is{' '}
                            {businessInsights.minimum.forecast_load_mw.toLocaleString()}{' '}
                            MW, which is{' '}
                            {Math.abs(
                              businessInsights
                                .minimum
                                .difference_percent
                            ).toFixed(2)}
                            % below the historical
                            baseline.
                          </span>
                        </div>
                      </div>

                      <div className="insight-item">
                        <div className="insight-icon">
                          !
                        </div>

                        <div className="insight-text">
                          <strong>
                            Abnormal Patterns
                          </strong>

                          <span>
                            {
                              businessInsights
                                .abnormal_patterns
                                .hours_above_10_percent_deviation
                            }{' '}
                            forecast hours exceed
                            10% deviation. Overall
                            severity:{' '}
                            {
                              businessInsights
                                .abnormal_patterns
                                .overall_severity
                            }
                            .
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="empty-data">
                      <strong>
                        Loading intelligence...
                      </strong>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="dashboard-card">
                <div className="card-header">
                  <h3>Peak Hours</h3>
                  <span>
                    Historical Analysis
                  </span>
                </div>

                <div className="mini-card-content">
                  {peakHours.length > 0 ? (
                    <div>
                      {peakHours
                        .slice(0, 5)
                        .map((item, index) => (
                          <div
                            key={item.hour}
                            style={{
                              display: 'flex',
                              justifyContent:
                                'space-between',
                              alignItems:
                                'center',
                              padding:
                                '12px 0',
                              borderBottom:
                                index < 4
                                  ? '1px solid rgba(148, 163, 184, 0.08)'
                                  : 'none',
                            }}
                          >
                            <div>
                              <strong
                                style={{
                                  display:
                                    'block',
                                  color:
                                    '#dbeafe',
                                  fontSize:
                                    '13px',
                                }}
                              >
                                {String(
                                  item.hour
                                ).padStart(
                                  2,
                                  '0'
                                )}
                                :00
                              </strong>

                              <span
                                style={{
                                  color:
                                    '#64748b',
                                  fontSize:
                                    '11px',
                                }}
                              >
                                Peak Rank #
                                {index + 1}
                              </span>
                            </div>

                            <div
                              style={{
                                color:
                                  '#22d3ee',
                                fontWeight:
                                  '600',
                                fontSize:
                                  '13px',
                              }}
                            >
                              {item.average_load_mw.toLocaleString(
                                undefined,
                                {
                                  maximumFractionDigits: 2,
                                }
                              )}{' '}
                              MW
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div className="empty-data">
                      <strong>
                        Loading peak hours...
                      </strong>
                    </div>
                  )}
                </div>
              </div>

              <div className="dashboard-card">
                <div className="card-header">
                  <h3>Peak Days</h3>
                  <span>
                    Historical Analysis
                  </span>
                </div>

                <div className="mini-card-content">
                  {peakDays.length > 0 ? (
                    <div>
                      {peakDays
                        .slice(0, 5)
                        .map((item, index) => (
                          <div
                            key={item.day_of_week}
                            style={{
                              display: 'flex',
                              justifyContent:
                                'space-between',
                              alignItems:
                                'center',
                              padding:
                                '12px 0',
                              borderBottom:
                                index < 4
                                  ? '1px solid rgba(148, 163, 184, 0.08)'
                                  : 'none',
                            }}
                          >
                            <div>
                              <strong
                                style={{
                                  display:
                                    'block',
                                  color:
                                    '#dbeafe',
                                  fontSize:
                                    '13px',
                                }}
                              >
                                {
                                  item.day_of_week
                                }
                              </strong>

                              <span
                                style={{
                                  color:
                                    '#64748b',
                                  fontSize:
                                    '11px',
                                }}
                              >
                                Peak Rank #
                                {index + 1}
                              </span>
                            </div>

                            <div
                              style={{
                                color:
                                  '#22d3ee',
                                fontWeight:
                                  '600',
                                fontSize:
                                  '13px',
                              }}
                            >
                              {item.average_load_mw.toLocaleString(
                                undefined,
                                {
                                  maximumFractionDigits: 2,
                                }
                              )}{' '}
                              MW
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div className="empty-data">
                      <strong>
                        Loading peak days...
                      </strong>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}

export default Dashboard