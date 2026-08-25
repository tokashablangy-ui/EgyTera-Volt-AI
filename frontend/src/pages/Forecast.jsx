import { useMemo, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { useNavigate } from 'react-router-dom'
import egyteraLogo from '../assets/egytera-logo.png'
import API_BASE_URL from '../api'

function Forecast() {
  const navigate = useNavigate()

  const [hours, setHours] = useState(168)
  const [forecast, setForecast] = useState(null)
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
      active: true,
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

  const generateForecast = async () => {
    try {
      setLoading(true)
      setError('')
      setForecast(null)

      const forecastHours = Number(hours)

      if (!forecastHours || forecastHours < 1) {
        setError('Forecast hours must be greater than 0.')
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/api/forecast/generate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            hours: forecastHours,
          }),
        }
      )

      if (!response.ok) {
        throw new Error('Failed to generate forecast')
      }

      const result = await response.json()
      setForecast(result)
    } catch (err) {
      console.error('Forecast error:', err)

      setError(
        'Unable to generate forecast. Please check that the backend API is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  const chartData =
    forecast?.hourly?.map((item) => ({
      datetime: item.datetime,
      displayTime: new Date(item.datetime).toLocaleString(),
      load: item.predicted_load_mw,
    })) || []

  const averageForecast = forecast?.summary?.average_load_mw ?? null

  const peakLabel = useMemo(() => {
    if (!forecast?.summary?.peak_datetime) {
      return '—'
    }

    return new Date(
      forecast.summary.peak_datetime
    ).toLocaleString(undefined, {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }, [forecast])

  const minimumLabel = useMemo(() => {
    if (!forecast?.summary?.minimum_datetime) {
      return '—'
    }

    return new Date(
      forecast.summary.minimum_datetime
    ).toLocaleString(undefined, {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }, [forecast])

  const selectPreset = (value) => {
    setHours(value)
  }

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .forecast-page {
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

        .forecast-sidebar {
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

        .forecast-brand {
          min-height: 100px;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 18px 22px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
        }

        .forecast-logo {
          width: 54px;
          height: 54px;
          object-fit: contain;
          filter:
            drop-shadow(0 0 10px rgba(34, 211, 238, 0.28));
        }

        .forecast-brand h2 {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
        }

        .forecast-brand p {
          margin: 5px 0 0;
          font-size: 11px;
          color: #6f8097;
          letter-spacing: 0.8px;
        }

        .forecast-nav {
          padding: 24px 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }

        .forecast-nav button {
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

        .forecast-nav button:hover {
          color: #d7e4f7;
          background: rgba(37, 99, 235, 0.06);
        }

        .forecast-nav button.active {
          color: #8db6ff;
          background: rgba(37, 99, 235, 0.12);
          border-color: rgba(59, 130, 246, 0.18);
        }

        .forecast-main {
          margin-left: 270px;
          width: calc(100% - 270px);
          min-width: 0;
        }

        .forecast-header {
          height: 100px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 40px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
          background: rgba(7, 17, 31, 0.90);
          backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .forecast-header h1 {
          margin: 0;
          font-size: 30px;
          font-weight: 750;
        }

        .forecast-header p {
          margin: 7px 0 0;
          color: #8293aa;
          font-size: 14px;
        }

        .forecast-api-status {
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

        .forecast-api-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: currentColor;
          box-shadow: 0 0 10px currentColor;
        }

        .forecast-content {
          width: 100%;
          padding: 34px 40px 55px;
        }

        .forecast-title {
          margin-bottom: 24px;
        }

        .forecast-title h2 {
          margin: 0 0 8px;
          font-size: 32px;
        }

        .forecast-title p {
          margin: 0;
          color: #8293aa;
          font-size: 15px;
        }

        .forecast-control-panel {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 18px 20px;
          margin-bottom: 24px;
          border: 1px solid rgba(148, 163, 184, 0.15);
          border-radius: 14px;
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.98)
            );
        }

        .forecast-horizon-area {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }

        .forecast-control-label {
          color: #9aabc0;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.4px;
          text-transform: uppercase;
        }

        .forecast-presets {
          display: flex;
          gap: 8px;
          padding: 4px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.12);
          background: rgba(9, 20, 38, 0.85);
        }

        .forecast-preset {
          min-width: 78px;
          height: 42px;
          padding: 0 14px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #8799ae;
          cursor: pointer;
          font-size: 14px;
          font-weight: 650;
          transition: 0.2s ease;
        }

        .forecast-preset:hover {
          color: #f8fafc;
          background: rgba(59, 130, 246, 0.08);
        }

        .forecast-preset.active {
          color: white;
          background:
            linear-gradient(
              90deg,
              #2563eb,
              #3b82f6
            );
          box-shadow: 0 8px 20px rgba(37, 99, 235, 0.25);
        }

        .forecast-custom-input {
          width: 120px;
          height: 42px;
          padding: 0 12px;
          border-radius: 8px;
          border: 1px solid rgba(148, 163, 184, 0.18);
          background: #091426;
          color: #f8fafc;
          outline: none;
          font-size: 14px;
        }

        .forecast-custom-input:focus {
          border-color: rgba(34, 211, 238, 0.5);
        }

        .forecast-button {
          min-height: 46px;
          padding: 0 24px;
          border: 1px solid rgba(96, 165, 250, 0.45);
          border-radius: 9px;
          background:
            linear-gradient(
              90deg,
              #1265ff,
              #2f74f6
            );
          color: white;
          font-weight: 700;
          font-size: 15px;
          cursor: pointer;
          box-shadow: 0 10px 25px rgba(37, 99, 235, 0.20);
        }

        .forecast-button:hover {
          filter: brightness(1.08);
        }

        .forecast-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .forecast-error {
          margin-bottom: 20px;
          padding: 15px 16px;
          border-radius: 10px;
          border: 1px solid rgba(239, 68, 68, 0.25);
          background: rgba(239, 68, 68, 0.06);
          color: #fca5a5;
          font-size: 14px;
        }

        .forecast-kpis {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 24px;
        }

        .forecast-kpi {
          position: relative;
          overflow: hidden;
          min-height: 158px;
          padding: 22px 20px 18px;
          border-radius: 12px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.98)
            );
        }

        .forecast-kpi::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: var(--accent);
        }

        .forecast-kpi::after {
          content: '';
          position: absolute;
          width: 120px;
          height: 120px;
          right: -42px;
          top: -52px;
          border-radius: 50%;
          background: var(--glow);
          filter: blur(8px);
        }

        .forecast-kpi-icon {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
          border-radius: 9px;
          color: var(--accent);
          background: var(--icon-bg);
          font-size: 16px;
          position: relative;
          z-index: 1;
        }

        .forecast-kpi span {
          display: block;
          color: #91a5be;
          font-size: 12px;
          margin-bottom: 8px;
          text-transform: uppercase;
          font-weight: 700;
          letter-spacing: 0.45px;
          position: relative;
          z-index: 1;
        }

        .forecast-kpi strong {
          display: block;
          color: #f8fafc;
          font-size: 22px;
          line-height: 1.25;
          position: relative;
          z-index: 1;
        }

        .forecast-kpi small {
          display: block;
          margin-top: 8px;
          color: #7489a3;
          font-size: 12px;
          line-height: 1.4;
          position: relative;
          z-index: 1;
        }

        .forecast-kpi.purple {
          --accent: #a78bfa;
          --glow: rgba(167, 139, 250, 0.11);
          --icon-bg: rgba(167, 139, 250, 0.08);
        }

        .forecast-kpi.red {
          --accent: #fb7185;
          --glow: rgba(251, 113, 133, 0.11);
          --icon-bg: rgba(251, 113, 133, 0.08);
        }

        .forecast-kpi.cyan {
          --accent: #22d3ee;
          --glow: rgba(34, 211, 238, 0.12);
          --icon-bg: rgba(34, 211, 238, 0.08);
        }

        .forecast-kpi.blue {
          --accent: #60a5fa;
          --glow: rgba(59, 130, 246, 0.12);
          --icon-bg: rgba(59, 130, 246, 0.09);
        }

        .forecast-kpi.yellow {
          --accent: #fbbf24;
          --glow: rgba(251, 191, 36, 0.10);
          --icon-bg: rgba(251, 191, 36, 0.08);
        }

        .forecast-main-grid {
          width: 100%;
          display: grid;
          grid-template-columns: minmax(0, 2.4fr) minmax(280px, 0.8fr);
          gap: 22px;
        }

        .forecast-card,
        .forecast-side-card,
        .forecast-detail-card {
          border: 1px solid rgba(148, 163, 184, 0.13);
          border-radius: 12px;
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.93),
              rgba(7, 17, 31, 0.98)
            );
          overflow: hidden;
        }

        .forecast-card {
          min-width: 0;
          position: relative;
        }

        .forecast-card::before {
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
              #60a5fa,
              #a78bfa
            );
        }

        .forecast-card-header {
          min-height: 76px;
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(148, 163, 184, 0.09);
        }

        .forecast-card-header h3 {
          margin: 0;
          font-size: 19px;
        }

        .forecast-card-header span {
          color: #7890aa;
          font-size: 12px;
        }

        .forecast-chart {
          height: 455px;
          padding: 28px 22px 18px;
        }

        .forecast-empty {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          color: #64748b;
          font-size: 15px;
        }

        .forecast-side-stack {
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .forecast-side-card {
          padding: 22px;
        }

        .forecast-side-card h3 {
          margin: 0 0 6px;
          font-size: 18px;
        }

        .forecast-side-card > p {
          margin: 0 0 18px;
          color: #7489a3;
          font-size: 13px;
        }

        .forecast-side-stat {
          padding: 14px 0;
          border-bottom: 1px solid rgba(148, 163, 184, 0.08);
        }

        .forecast-side-stat:last-child {
          border-bottom: 0;
        }

        .forecast-side-stat span {
          display: block;
          margin-bottom: 6px;
          color: #7890aa;
          font-size: 12px;
          text-transform: uppercase;
        }

        .forecast-side-stat strong {
          color: #f8fafc;
          font-size: 17px;
        }

        .forecast-side-stat.peak strong {
          color: #fb9aa9;
        }

        .forecast-side-stat.minimum strong {
          color: #67e8f9;
        }

        .forecast-details {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
          margin-top: 22px;
        }

        .forecast-detail-card {
          padding: 22px;
        }

        .forecast-detail-card h3 {
          margin: 0 0 18px;
          font-size: 18px;
        }

        .forecast-detail-row {
          display: flex;
          justify-content: space-between;
          gap: 22px;
          padding: 13px 0;
          border-bottom: 1px solid rgba(148, 163, 184, 0.08);
        }

        .forecast-detail-row:last-child {
          border-bottom: 0;
        }

        .forecast-detail-row span {
          color: #8293aa;
          font-size: 13px;
        }

        .forecast-detail-row strong {
          color: #dbeafe;
          font-size: 13px;
          text-align: right;
        }

        @media (max-width: 1400px) {
          .forecast-kpis {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 1180px) {
          .forecast-main-grid {
            grid-template-columns: 1fr;
          }

          .forecast-side-stack {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .forecast-details {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 1000px) {
          .forecast-kpis {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .forecast-control-panel {
            align-items: flex-start;
            flex-direction: column;
          }
        }

        @media (max-width: 800px) {
          .forecast-sidebar {
            display: none;
          }

          .forecast-main {
            margin-left: 0;
            width: 100%;
          }

          .forecast-header {
            padding: 0 20px;
          }

          .forecast-content {
            padding: 26px 20px 40px;
          }

          .forecast-kpis {
            grid-template-columns: 1fr;
          }

          .forecast-side-stack {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 520px) {
          .forecast-header h1 {
            font-size: 22px;
          }

          .forecast-header p {
            display: none;
          }

          .forecast-title h2 {
            font-size: 26px;
          }

          .forecast-title p {
            font-size: 14px;
          }

          .forecast-horizon-area {
            align-items: flex-start;
            flex-direction: column;
          }

          .forecast-presets {
            width: 100%;
            overflow-x: auto;
          }

          .forecast-chart {
            height: 320px;
            padding-left: 8px;
            padding-right: 8px;
          }
        }
      `}</style>

      <div className="forecast-page">
        <aside className="forecast-sidebar">
          <div className="forecast-brand">
            <img
              src={egyteraLogo}
              alt="EgyTera Volt AI"
              className="forecast-logo"
            />

            <div>
              <h2>EgyTera Volt AI</h2>
              <p>ENERGY INTELLIGENCE</p>
            </div>
          </div>

          <nav className="forecast-nav">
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

        <main className="forecast-main">
          <header className="forecast-header">
            <div>
              <h1>Forecast</h1>

              <p>
                Generate recursive electricity demand forecasts using the
                XGBoost forecasting model
              </p>
            </div>

            <div className="forecast-api-status">
              <span className="forecast-api-dot" />
              API CONNECTED
            </div>
          </header>

          <div className="forecast-content">
            <div className="forecast-title">
              <h2>Electricity Demand Forecast</h2>

              <p>
                Recommended forecast horizon: 168 hours (7 days).
              </p>
            </div>

            <div className="forecast-control-panel">
              <div className="forecast-horizon-area">
                <span className="forecast-control-label">
                  Forecast Horizon
                </span>

                <div className="forecast-presets">
                  {[24, 72, 168].map((value) => (
                    <button
                      type="button"
                      key={value}
                      className={`forecast-preset ${
                        Number(hours) === value ? 'active' : ''
                      }`}
                      onClick={() => selectPreset(value)}
                    >
                      {value}h
                      {value === 168 ? ' Recommended' : ''}
                    </button>
                  ))}
                </div>

                <input
                  className="forecast-custom-input"
                  type="number"
                  min="1"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  aria-label="Custom forecast hours"
                />
              </div>

              <button
                type="button"
                className="forecast-button"
                onClick={generateForecast}
                disabled={loading}
              >
                {loading ? 'Generating...' : 'Generate Forecast'}
              </button>
            </div>

            {error && (
              <div className="forecast-error">
                {error}
              </div>
            )}

            <section className="forecast-kpis">
              <div className="forecast-kpi purple">
                <div className="forecast-kpi-icon">◉</div>
                <span>Average Forecast</span>

                <strong>
                  {forecast?.summary
                    ? `${forecast.summary.average_load_mw.toLocaleString()} MW`
                    : '—'}
                </strong>

                <small>Average predicted demand</small>
              </div>

              <div className="forecast-kpi red">
                <div className="forecast-kpi-icon">↗</div>
                <span>Maximum Forecast</span>

                <strong>
                  {forecast?.summary
                    ? `${forecast.summary.maximum_load_mw.toLocaleString()} MW`
                    : '—'}
                </strong>

                <small>Maximum predicted demand</small>
              </div>

              <div className="forecast-kpi cyan">
                <div className="forecast-kpi-icon">↘</div>
                <span>Minimum Forecast</span>

                <strong>
                  {forecast?.summary
                    ? `${forecast.summary.minimum_load_mw.toLocaleString()} MW`
                    : '—'}
                </strong>

                <small>Minimum predicted demand</small>
              </div>

              <div className="forecast-kpi blue">
                <div className="forecast-kpi-icon">◷</div>
                <span>Forecast Horizon</span>

                <strong>
                  {forecast
                    ? `${forecast.forecast_hours} Hours`
                    : '—'}
                </strong>

                <small>
                  {forecast
                    ? `${Math.round(
                        forecast.forecast_hours / 24
                      )} days`
                    : 'Recursive horizon'}
                </small>
              </div>

              <div className="forecast-kpi yellow">
                <div className="forecast-kpi-icon">◆</div>
                <span>Projected Peak Time</span>

                <strong>{peakLabel}</strong>

                <small>Highest predicted load window</small>
              </div>
            </section>

            <section className="forecast-main-grid">
              <div className="forecast-card">
                <div className="forecast-card-header">
                  <h3>7-Day Demand Forecast</h3>

                  <span>Predicted Load • MW</span>
                </div>

                <div className="forecast-chart">
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={chartData}
                        margin={{
                          top: 12,
                          right: 18,
                          left: 8,
                          bottom: 10,
                        }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(148, 163, 184, 0.10)"
                        />

                        <XAxis
                          dataKey="displayTime"
                          stroke="#7187a3"
                          tick={{
                            fill: '#8ba0ba',
                            fontSize: 12,
                          }}
                          minTickGap={80}
                          tickLine={false}
                          axisLine={{
                            stroke: 'rgba(100, 116, 139, 0.30)',
                          }}
                        />

                        <YAxis
                          stroke="#7187a3"
                          tick={{
                            fill: '#8ba0ba',
                            fontSize: 12,
                          }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) =>
                            `${Math.round(value / 1000)}k`
                          }
                        />

                        {averageForecast && (
                          <ReferenceLine
                            y={averageForecast}
                            stroke="#a78bfa"
                            strokeDasharray="6 6"
                            opacity={0.65}
                          />
                        )}

                        <Tooltip
                          formatter={(value) => [
                            `${Number(value).toLocaleString(undefined, {
                              maximumFractionDigits: 2,
                            })} MW`,
                            'Predicted Load',
                          ]}
                          labelStyle={{
                            color: '#dbeafe',
                          }}
                          contentStyle={{
                            background: '#081322',
                            border:
                              '1px solid rgba(59, 130, 246, 0.28)',
                            borderRadius: '10px',
                            color: '#f8fafc',
                            fontSize: '14px',
                            boxShadow:
                              '0 14px 35px rgba(0, 0, 0, 0.35)',
                          }}
                        />

                        <Line
                          type="monotone"
                          dataKey="load"
                          stroke="#22d3ee"
                          strokeWidth={3.4}
                          dot={false}
                          activeDot={{
                            r: 6,
                            fill: '#07111f',
                            stroke: '#22d3ee',
                            strokeWidth: 3,
                          }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="forecast-empty">
                      Enter a forecast horizon and press Generate Forecast.
                    </div>
                  )}
                </div>
              </div>

              <div className="forecast-side-stack">
                <div className="forecast-side-card">
                  <h3>Forecast Summary</h3>
                  <p>
                    Key operating windows from the generated forecast.
                  </p>

                  <div className="forecast-side-stat peak">
                    <span>Projected Peak</span>
                    <strong>
                      {forecast?.summary
                        ? `${forecast.summary.maximum_load_mw.toLocaleString()} MW`
                        : '—'}
                    </strong>
                  </div>

                  <div className="forecast-side-stat">
                    <span>Peak Time</span>
                    <strong>{peakLabel}</strong>
                  </div>

                  <div className="forecast-side-stat minimum">
                    <span>Projected Minimum</span>
                    <strong>
                      {forecast?.summary
                        ? `${forecast.summary.minimum_load_mw.toLocaleString()} MW`
                        : '—'}
                    </strong>
                  </div>

                  <div className="forecast-side-stat">
                    <span>Minimum Time</span>
                    <strong>{minimumLabel}</strong>
                  </div>
                </div>

                <div className="forecast-side-card">
                  <h3>Execution Metadata</h3>
                  <p>
                    Model and forecast execution details.
                  </p>

                  <div className="forecast-side-stat">
                    <span>Model</span>
                    <strong>
                      {forecast?.model || 'XGBoost Forecasting'}
                    </strong>
                  </div>

                  <div className="forecast-side-stat">
                    <span>Forecast Type</span>
                    <strong>
                      {forecast?.forecast_type || 'Recursive'}
                    </strong>
                  </div>

                  <div className="forecast-side-stat">
                    <span>Recommended Horizon</span>
                    <strong>168 Hours / 7 Days</strong>
                  </div>
                </div>
              </div>
            </section>

            {forecast && (
              <section className="forecast-details">
                <div className="forecast-detail-card">
                  <h3>Forecast Period</h3>

                  <div className="forecast-detail-row">
                    <span>Forecast Start</span>
                    <strong>
                      {new Date(
                        forecast.forecast_start
                      ).toLocaleString()}
                    </strong>
                  </div>

                  <div className="forecast-detail-row">
                    <span>Forecast End</span>
                    <strong>
                      {new Date(
                        forecast.forecast_end
                      ).toLocaleString()}
                    </strong>
                  </div>

                  <div className="forecast-detail-row">
                    <span>Peak Time</span>
                    <strong>
                      {new Date(
                        forecast.summary.peak_datetime
                      ).toLocaleString()}
                    </strong>
                  </div>

                  <div className="forecast-detail-row">
                    <span>Minimum Time</span>
                    <strong>
                      {new Date(
                        forecast.summary.minimum_datetime
                      ).toLocaleString()}
                    </strong>
                  </div>
                </div>

                <div className="forecast-detail-card">
                  <h3>Model Validation</h3>

                  <div className="forecast-detail-row">
                    <span>Model</span>
                    <strong>{forecast.model}</strong>
                  </div>

                  <div className="forecast-detail-row">
                    <span>Forecast Type</span>
                    <strong>{forecast.forecast_type}</strong>
                  </div>

                  <div className="forecast-detail-row">
                    <span>Recursive Test MAPE</span>
                    <strong>
                      {
                        forecast.model_validation
                          .recursive_test_mape_percent
                      }
                      %
                    </strong>
                  </div>

                  <div className="forecast-detail-row">
                    <span>Recursive Test R²</span>
                    <strong>
                      {
                        forecast.model_validation
                          .recursive_test_r2
                      }
                    </strong>
                  </div>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>
    </>
  )
}

export default Forecast