import { useEffect, useMemo, useState } from 'react'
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

function HistoricalAnalytics() {
  const navigate = useNavigate()

  const [hourlyData, setHourlyData] = useState([])
  const [dailyData, setDailyData] = useState([])
  const [monthlyData, setMonthlyData] = useState([])
  const [yearlyData, setYearlyData] = useState([])
  const [loading, setLoading] = useState(true)
  const [apiConnected, setApiConnected] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)

        const [hourlyRes, dailyRes, monthlyRes, yearlyRes] =
          await Promise.all([
            fetch(`${API_BASE_URL}/api/dashboard/hourly`),
            fetch(`${API_BASE_URL}/api/dashboard/daily`),
            fetch(`${API_BASE_URL}/api/dashboard/monthly`),
            fetch(`${API_BASE_URL}/api/dashboard/yearly`),
          ])

        if (
          !hourlyRes.ok ||
          !dailyRes.ok ||
          !monthlyRes.ok ||
          !yearlyRes.ok
        ) {
          throw new Error('Failed to load historical analytics data')
        }

        const hourly = await hourlyRes.json()
        const daily = await dailyRes.json()
        const monthly = await monthlyRes.json()
        const yearly = await yearlyRes.json()

        setHourlyData(hourly.data || [])
        setDailyData(daily.data || [])
        setMonthlyData(monthly.data || [])
        setYearlyData(yearly.data || [])

        setApiConnected(true)
      } catch (error) {
        console.error('Historical analytics error:', error)
        setApiConnected(false)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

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
      active: true,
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

  const formatMW = (value) => {
    const number = Number(value)

    if (!Number.isFinite(number)) {
      return '--'
    }

    return `${number.toLocaleString(undefined, {
      maximumFractionDigits: 2,
    })} MW`
  }

  const historicalStats = useMemo(() => {
    const hourlyValues = hourlyData
      .map((item) => Number(item.PJME_MW))
      .filter(Number.isFinite)

    const dailyValues = dailyData
      .map((item) => ({
        day: item.DayOfWeek,
        value: Number(item['Average Consumption (MW)']),
      }))
      .filter((item) => Number.isFinite(item.value))

    if (hourlyValues.length === 0) {
      return {
        averageLoad: null,
        maxAverageLoad: null,
        minAverageLoad: null,
        peakHour: null,
        peakDay: null,
      }
    }

    const averageLoad =
      hourlyValues.reduce((sum, value) => sum + value, 0) /
      hourlyValues.length

    const maxAverageLoad = Math.max(...hourlyValues)
    const minAverageLoad = Math.min(...hourlyValues)

    const peakHourItem = hourlyData.reduce((best, item) => {
      const value = Number(item.PJME_MW)

      if (!Number.isFinite(value)) {
        return best
      }

      if (!best || value > Number(best.PJME_MW)) {
        return item
      }

      return best
    }, null)

    const peakDayItem = dailyValues.reduce((best, item) => {
      if (!best || item.value > best.value) {
        return item
      }

      return best
    }, null)

    return {
      averageLoad,
      maxAverageLoad,
      minAverageLoad,
      peakHour: peakHourItem?.Hour ?? null,
      peakDay: peakDayItem?.day ?? null,
    }
  }, [hourlyData, dailyData])

  const insightText = useMemo(() => {
    if (
      historicalStats.peakHour === null ||
      !historicalStats.peakDay
    ) {
      return 'Historical electricity demand patterns are being analyzed from the connected PJME dataset.'
    }

    const hour = String(historicalStats.peakHour).padStart(2, '0')

    return `Historical demand patterns indicate the strongest average hourly load around ${hour}:00, while ${historicalStats.peakDay} records the highest average demand among the days of the week.`
  }, [historicalStats])

  const renderChart = ({
    data,
    xKey,
    yKey,
    title,
    color,
    accentClass,
    xTickFormatter,
    xInterval = 0,
  }) => (
    <div className={`historical-card ${accentClass}`}>
      <div className="historical-card-header">
        <div>
          <span
            className="historical-card-dot"
            style={{
              background: color,
              boxShadow: `0 0 14px ${color}`,
            }}
          />

          <h3>{title}</h3>
        </div>

        <span>Load • MW</span>
      </div>

      <div className="historical-chart">
        {loading ? (
          <div className="historical-loading">
            Loading historical data...
          </div>
        ) : data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{
                top: 10,
                right: 18,
                left: 8,
                bottom: 8,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148, 163, 184, 0.10)"
                vertical
              />

              <XAxis
                dataKey={xKey}
                stroke="#7187a3"
                interval={xInterval}
                tickFormatter={xTickFormatter}
                tick={{
                  fill: '#8ba0ba',
                  fontSize: 13,
                }}
                tickLine={false}
                axisLine={{
                  stroke: 'rgba(100, 116, 139, 0.30)',
                }}
              />

              <YAxis
                stroke="#7187a3"
                tick={{
                  fill: '#8ba0ba',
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
                  `${Number(value).toLocaleString(undefined, {
                    maximumFractionDigits: 2,
                  })} MW`,
                  'Average Load',
                ]}
                contentStyle={{
                  background: '#081322',
                  border: `1px solid ${color}55`,
                  borderRadius: '10px',
                  color: '#f8fafc',
                  fontSize: '14px',
                  boxShadow: '0 14px 35px rgba(0, 0, 0, 0.35)',
                }}
                labelStyle={{
                  color: '#dbeafe',
                  marginBottom: '5px',
                }}
              />

              <Line
                type="monotone"
                dataKey={yKey}
                stroke={color}
                strokeWidth={3.4}
                dot={false}
                activeDot={{
                  r: 6,
                  fill: '#07111f',
                  stroke: color,
                  strokeWidth: 3,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="historical-loading">
            No historical data available.
          </div>
        )}
      </div>
    </div>
  )

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .historical-page {
          min-height: 100vh;
          display: flex;
          background:
            radial-gradient(
              circle at 74% 8%,
              rgba(37, 99, 235, 0.08),
              transparent 30%
            ),
            #07111f;
          color: #f8fafc;
        }

        .historical-sidebar {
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

        .historical-brand {
          min-height: 100px;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 18px 22px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
        }

        .historical-logo {
          width: 54px;
          height: 54px;
          object-fit: contain;
          filter:
            drop-shadow(0 0 10px rgba(34, 211, 238, 0.28));
        }

        .historical-brand h2 {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
          color: #f8fafc;
        }

        .historical-brand p {
          margin: 5px 0 0;
          font-size: 11px;
          color: #6f8097;
          letter-spacing: 0.8px;
        }

        .historical-nav {
          padding: 24px 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }

        .historical-nav button {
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

        .historical-nav button:hover {
          color: #d7e4f7;
          background: rgba(37, 99, 235, 0.06);
        }

        .historical-nav button.active {
          color: #8db6ff;
          background: rgba(37, 99, 235, 0.12);
          border-color: rgba(59, 130, 246, 0.18);
        }

        .historical-main {
          margin-left: 270px;
          width: calc(100% - 270px);
          min-width: 0;
        }

        .historical-header {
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

        .historical-header h1 {
          margin: 0;
          font-size: 30px;
          font-weight: 750;
        }

        .historical-header p {
          margin: 7px 0 0;
          color: #8293aa;
          font-size: 14px;
        }

        .historical-api-status {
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

        .historical-api-status.offline {
          color: #fca5a5;
          border-color: rgba(248, 113, 113, 0.25);
          background: rgba(127, 29, 29, 0.10);
        }

        .historical-status-dot {
          width: 8px;
          height: 8px;
          border-radius: 999px;
          background: currentColor;
          box-shadow: 0 0 10px currentColor;
        }

        .historical-content {
          width: 100%;
          max-width: none;
          padding: 34px 40px 55px;
        }

        .historical-title {
          margin-bottom: 24px;
        }

        .historical-title h2 {
          margin: 0 0 8px;
          font-size: 32px;
        }

        .historical-title p {
          margin: 0;
          color: #8293aa;
          font-size: 15px;
        }

        .historical-insight-banner {
          width: 100%;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 25px 28px;
          margin: 24px 0 28px;
          border-radius: 14px;
          border: 1px solid rgba(34, 211, 238, 0.32);
          background:
            linear-gradient(
              120deg,
              rgba(13, 31, 56, 0.98),
              rgba(8, 24, 44, 0.95)
            );
          box-shadow:
            0 12px 35px rgba(0, 0, 0, 0.14),
            inset 0 0 30px rgba(34, 211, 238, 0.025);
        }

        .historical-insight-banner::after {
          content: '';
          position: absolute;
          width: 260px;
          height: 260px;
          border-radius: 50%;
          right: -90px;
          top: -130px;
          background: rgba(34, 211, 238, 0.08);
          filter: blur(6px);
          pointer-events: none;
        }

        .historical-insight-icon {
          width: 58px;
          height: 58px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 24px;
          color: #67e8f9;
          border: 1px solid rgba(34, 211, 238, 0.20);
          background:
            linear-gradient(
              145deg,
              rgba(34, 211, 238, 0.14),
              rgba(37, 99, 235, 0.10)
            );
          box-shadow: 0 0 25px rgba(34, 211, 238, 0.08);
        }

        .historical-insight-text {
          position: relative;
          z-index: 1;
        }

        .historical-insight-text h3 {
          margin: 0 0 8px;
          font-size: 20px;
          color: #f8fafc;
        }

        .historical-insight-text p {
          margin: 0;
          color: #b5c5d8;
          line-height: 1.7;
          font-size: 15px;
        }

        .historical-kpi-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 28px;
        }

        .historical-kpi-card {
          position: relative;
          min-height: 165px;
          padding: 22px 20px 18px;
          overflow: hidden;
          border-radius: 12px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.98)
            );
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.08);
        }

        .historical-kpi-card::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: var(--accent);
        }

        .historical-kpi-card::after {
          content: '';
          position: absolute;
          width: 120px;
          height: 120px;
          right: -40px;
          top: -50px;
          border-radius: 50%;
          background: var(--glow);
          filter: blur(8px);
        }

        .historical-kpi-icon {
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

        .historical-kpi-label {
          display: block;
          margin-bottom: 8px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.55px;
          text-transform: uppercase;
          color: #91a5be;
          position: relative;
          z-index: 1;
        }

        .historical-kpi-value {
          margin: 0;
          font-size: 23px;
          line-height: 1.25;
          font-weight: 750;
          color: #f8fafc;
          position: relative;
          z-index: 1;
        }

        .historical-kpi-subtitle {
          margin: 8px 0 0;
          font-size: 12px;
          color: #7489a3;
          line-height: 1.4;
          position: relative;
          z-index: 1;
        }

        .historical-kpi-card.cyan {
          --accent: #22d3ee;
          --glow: rgba(34, 211, 238, 0.12);
          --icon-bg: rgba(34, 211, 238, 0.08);
        }

        .historical-kpi-card.blue {
          --accent: #60a5fa;
          --glow: rgba(59, 130, 246, 0.12);
          --icon-bg: rgba(59, 130, 246, 0.09);
        }

        .historical-kpi-card.yellow {
          --accent: #fbbf24;
          --glow: rgba(251, 191, 36, 0.10);
          --icon-bg: rgba(251, 191, 36, 0.08);
        }

        .historical-kpi-card.purple {
          --accent: #a78bfa;
          --glow: rgba(167, 139, 250, 0.11);
          --icon-bg: rgba(167, 139, 250, 0.08);
        }

        .historical-kpi-card.pink {
          --accent: #fb7185;
          --glow: rgba(251, 113, 133, 0.10);
          --icon-bg: rgba(251, 113, 133, 0.08);
        }

        .historical-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
        }

        .historical-card {
          width: 100%;
          min-width: 0;
          position: relative;
          border: 1px solid rgba(148, 163, 184, 0.13);
          border-radius: 12px;
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.93),
              rgba(7, 17, 31, 0.98)
            );
          overflow: hidden;
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.08);
        }

        .historical-card::before {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          top: 0;
          height: 3px;
          background: var(--chart-accent);
          opacity: 0.9;
        }

        .historical-card.chart-cyan {
          --chart-accent: #22d3ee;
        }

        .historical-card.chart-blue {
          --chart-accent: #60a5fa;
        }

        .historical-card.chart-purple {
          --chart-accent: #a78bfa;
        }

        .historical-card.chart-pink {
          --chart-accent: #fb7185;
        }

        .historical-card-header {
          min-height: 76px;
          padding: 0 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(148, 163, 184, 0.09);
        }

        .historical-card-header > div {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .historical-card-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
        }

        .historical-card-header h3 {
          margin: 0;
          font-size: 18px;
          color: #f8fafc;
        }

        .historical-card-header > span {
          color: #7890aa;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.45px;
        }

        .historical-chart {
          width: 100%;
          height: 400px;
          padding: 28px 24px 20px;
        }

        .historical-loading {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #8293aa;
          font-size: 15px;
        }

        @media (max-width: 1350px) {
          .historical-kpi-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 1100px) {
          .historical-grid {
            grid-template-columns: 1fr;
          }

          .historical-kpi-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 800px) {
          .historical-sidebar {
            display: none;
          }

          .historical-main {
            margin-left: 0;
            width: 100%;
          }

          .historical-header {
            padding: 0 20px;
          }

          .historical-content {
            padding: 26px 20px 40px;
          }

          .historical-kpi-grid {
            grid-template-columns: 1fr;
          }

          .historical-insight-banner {
            align-items: flex-start;
          }
        }

        @media (max-width: 520px) {
          .historical-header h1 {
            font-size: 22px;
          }

          .historical-header p {
            display: none;
          }

          .historical-api-status {
            font-size: 10px;
            padding: 8px 10px;
          }

          .historical-title h2 {
            font-size: 26px;
          }

          .historical-title p {
            font-size: 14px;
          }

          .historical-chart {
            height: 300px;
            padding: 20px 8px 12px;
          }

          .historical-card-header h3 {
            font-size: 16px;
          }
        }
      `}</style>

      <div className="historical-page">
        <aside className="historical-sidebar">
          <div className="historical-brand">
            <img
              src={egyteraLogo}
              alt="EgyTera Volt AI"
              className="historical-logo"
            />

            <div>
              <h2>EgyTera Volt AI</h2>
              <p>ENERGY INTELLIGENCE</p>
            </div>
          </div>

          <nav className="historical-nav">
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

        <main className="historical-main">
          <header className="historical-header">
            <div>
              <h1>Historical Analytics</h1>

              <p>
                Explore electricity demand patterns across multiple
                historical periods
              </p>
            </div>

            <div
              className={`historical-api-status ${
                !apiConnected ? 'offline' : ''
              }`}
            >
              <span className="historical-status-dot" />

              {apiConnected ? 'API CONNECTED' : 'API OFFLINE'}
            </div>
          </header>

          <div className="historical-content">
            <div className="historical-title">
              <h2>Historical Demand Analysis</h2>

              <p>
                Compare hourly, daily, monthly, and yearly electricity
                demand behavior.
              </p>
            </div>

            <div className="historical-insight-banner">
              <div className="historical-insight-icon">✦</div>

              <div className="historical-insight-text">
                <h3>Volt AI Historical Insight</h3>

                <p>{insightText}</p>
              </div>
            </div>

            <section className="historical-kpi-grid">
              <div className="historical-kpi-card cyan">
                <div className="historical-kpi-icon">◉</div>

                <span className="historical-kpi-label">
                  Average Hourly Load
                </span>

                <h3 className="historical-kpi-value">
                  {formatMW(historicalStats.averageLoad)}
                </h3>

                <p className="historical-kpi-subtitle">
                  Average across 24 hourly profiles
                </p>
              </div>

              <div className="historical-kpi-card blue">
                <div className="historical-kpi-icon">↗</div>

                <span className="historical-kpi-label">
                  Highest Avg Hourly Load
                </span>

                <h3 className="historical-kpi-value">
                  {formatMW(historicalStats.maxAverageLoad)}
                </h3>

                <p className="historical-kpi-subtitle">
                  Highest hourly average demand
                </p>
              </div>

              <div className="historical-kpi-card yellow">
                <div className="historical-kpi-icon">↘</div>

                <span className="historical-kpi-label">
                  Lowest Avg Hourly Load
                </span>

                <h3 className="historical-kpi-value">
                  {formatMW(historicalStats.minAverageLoad)}
                </h3>

                <p className="historical-kpi-subtitle">
                  Lowest hourly average demand
                </p>
              </div>

              <div className="historical-kpi-card purple">
                <div className="historical-kpi-icon">◷</div>

                <span className="historical-kpi-label">
                  Peak Average Hour
                </span>

                <h3 className="historical-kpi-value">
                  {historicalStats.peakHour !== null
                    ? `${String(historicalStats.peakHour).padStart(
                        2,
                        '0'
                      )}:00`
                    : '--'}
                </h3>

                <p className="historical-kpi-subtitle">
                  Strongest hourly demand period
                </p>
              </div>

              <div className="historical-kpi-card pink">
                <div className="historical-kpi-icon">◇</div>

                <span className="historical-kpi-label">
                  Highest Demand Day
                </span>

                <h3 className="historical-kpi-value">
                  {historicalStats.peakDay || '--'}
                </h3>

                <p className="historical-kpi-subtitle">
                  Highest average weekday demand
                </p>
              </div>
            </section>

            <section className="historical-grid">
              {renderChart({
                data: hourlyData,
                xKey: 'Hour',
                yKey: 'PJME_MW',
                title: 'Hourly Load Pattern',
                color: '#22d3ee',
                accentClass: 'chart-cyan',
                xInterval: 1,
              })}

              {renderChart({
                data: dailyData,
                xKey: 'DayOfWeek',
                yKey: 'Average Consumption (MW)',
                title: 'Daily Load Pattern',
                color: '#60a5fa',
                accentClass: 'chart-blue',
                xTickFormatter: (value) =>
                  String(value).slice(0, 3),
                xInterval: 0,
              })}

              {renderChart({
                data: monthlyData,
                xKey: 'MonthName',
                yKey: 'PJME_MW',
                title: 'Monthly Load Pattern',
                color: '#a78bfa',
                accentClass: 'chart-purple',
                xTickFormatter: (value) =>
                  String(value).slice(0, 3),
                xInterval: 0,
              })}

              {renderChart({
                data: yearlyData,
                xKey: 'Year',
                yKey: 'PJME_MW',
                title: 'Yearly Load Trend',
                color: '#fb7185',
                accentClass: 'chart-pink',
                xInterval: 1,
              })}
            </section>
          </div>
        </main>
      </div>
    </>
  )
}

export default HistoricalAnalytics