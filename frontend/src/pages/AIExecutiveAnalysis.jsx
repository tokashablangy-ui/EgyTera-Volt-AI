import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import egyteraLogo from '../assets/egytera-logo.png'
import API_BASE_URL from '../api'

function AIExecutiveAnalysis() {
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
    },
    {
      icon: '✦',
      label: 'AI Executive Analysis',
      path: '/ai-executive-analysis',
      active: true,
    },
    {
      icon: '⚙',
      label: 'Model & System Info',
      path: '/model-system-info',
    },
  ]

  useEffect(() => {
    const loadAnalysis = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
  `${API_BASE_URL}/api/ai/executive-analysis?hours=168`
)

        const result = await response.json()

        if (!response.ok) {
          throw new Error(
            result.detail || 'Failed to load AI executive analysis'
          )
        }

        setData(result)
      } catch (err) {
        console.error('AI executive analysis error:', err)

        setError(
          err.message ||
            'Unable to load AI executive analysis. Please check the API.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadAnalysis()
  }, [])

  const analysisSource = data?.ai_source || 'unknown'

  const sourceLabel =
    analysisSource === 'gemini'
      ? 'GEMINI AI ANALYSIS'
      : analysisSource === 'fallback'
      ? 'FALLBACK ANALYSIS'
      : 'ANALYSIS READY'

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .ai-page {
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

        .ai-sidebar {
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

        .ai-brand {
          min-height: 100px;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 18px 22px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
        }

        .ai-logo {
          width: 54px;
          height: 54px;
          object-fit: contain;
          filter:
            drop-shadow(
              0 0 10px rgba(34, 211, 238, 0.28)
            );
        }

        .ai-brand h2 {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
        }

        .ai-brand p {
          margin: 5px 0 0;
          font-size: 11px;
          color: #6f8097;
          letter-spacing: 0.8px;
        }

        .ai-nav {
          padding: 24px 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }

        .ai-nav button {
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

        .ai-nav button:hover {
          color: #d7e4f7;
          background: rgba(37, 99, 235, 0.06);
        }

        .ai-nav button.active {
          color: #8db6ff;
          background: rgba(37, 99, 235, 0.12);
          border-color: rgba(59, 130, 246, 0.18);
        }

        .ai-main {
          margin-left: 270px;
          width: calc(100% - 270px);
          min-width: 0;
        }

        .ai-header {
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

        .ai-header h1 {
          margin: 0;
          font-size: 30px;
          font-weight: 750;
        }

        .ai-header p {
          margin: 7px 0 0;
          color: #8293aa;
          font-size: 14px;
        }

        .ai-status {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 750;
          letter-spacing: 0.35px;
        }

        .ai-status::before {
          content: '';
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: currentColor;
          box-shadow: 0 0 10px currentColor;
        }

        .ai-status.gemini {
          border: 1px solid rgba(34, 211, 238, 0.25);
          color: #67e8f9;
          background: rgba(8, 145, 178, 0.08);
        }

        .ai-status.fallback {
          border: 1px solid rgba(245, 158, 11, 0.3);
          color: #fde68a;
          background: rgba(245, 158, 11, 0.08);
        }

        .ai-status.unknown {
          border: 1px solid rgba(148, 163, 184, 0.2);
          color: #94a3b8;
          background: rgba(148, 163, 184, 0.06);
        }

        .ai-content {
          width: 100%;
          padding: 34px 40px 55px;
        }

        .ai-title {
          margin-bottom: 26px;
        }

        .ai-title h2 {
          margin: 0 0 8px;
          font-size: 32px;
        }

        .ai-title p {
          margin: 0;
          color: #8293aa;
          font-size: 15px;
        }

        .ai-loading {
          min-height: 400px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #8293aa;
          font-size: 15px;
        }

        .ai-error {
          padding: 15px 16px;
          margin-bottom: 20px;
          border-radius: 10px;
          border: 1px solid rgba(239, 68, 68, 0.25);
          background: rgba(239, 68, 68, 0.06);
          color: #fca5a5;
          font-size: 14px;
        }

        .ai-warning {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          margin-bottom: 24px;
          padding: 18px 20px;
          border-radius: 11px;
          border: 1px solid rgba(245, 158, 11, 0.24);
          background:
            linear-gradient(
              120deg,
              rgba(245, 158, 11, 0.07),
              rgba(120, 53, 15, 0.03)
            );
          color: #d6b975;
        }

        .ai-warning-icon {
          width: 34px;
          height: 34px;
          flex: 0 0 34px;
          display: grid;
          place-items: center;
          border-radius: 9px;
          background: rgba(245, 158, 11, 0.12);
          color: #fbbf24;
          font-size: 16px;
          font-weight: 800;
        }

        .ai-warning-content strong {
          display: block;
          margin-bottom: 6px;
          color: #fde68a;
          font-size: 14px;
        }

        .ai-warning-content span {
          color: #b5a071;
          font-size: 13px;
          line-height: 1.65;
        }

        .ai-summary-card {
          position: relative;
          overflow: hidden;
          padding: 28px;
          margin-bottom: 24px;
          border-radius: 14px;
          border: 1px solid rgba(34, 211, 238, 0.24);
          background:
            linear-gradient(
              120deg,
              rgba(8, 40, 64, 0.92),
              rgba(7, 17, 31, 0.98)
            );
          box-shadow:
            inset 0 0 45px rgba(34, 211, 238, 0.035);
        }

        .ai-summary-card::after {
          content: '';
          position: absolute;
          width: 250px;
          height: 250px;
          right: -90px;
          top: -120px;
          border-radius: 50%;
          background: rgba(34, 211, 238, 0.08);
          filter: blur(8px);
        }

        .ai-summary-label {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 14px;
          padding: 7px 11px;
          border-radius: 999px;
          background: rgba(34, 211, 238, 0.08);
          border: 1px solid rgba(34, 211, 238, 0.14);
          color: #67e8f9;
          font-size: 11px;
          font-weight: 750;
          letter-spacing: 0.55px;
        }

        .ai-summary-label::before {
          content: '✦';
        }

        .ai-summary-card h3 {
          position: relative;
          z-index: 1;
          margin: 0 0 14px;
          font-size: 23px;
        }

        .ai-summary-card p {
          position: relative;
          z-index: 1;
          margin: 0;
          color: #afc0d4;
          font-size: 15px;
          line-height: 1.85;
        }

        .ai-analysis-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 24px;
        }

        .ai-card {
          position: relative;
          overflow: hidden;
          min-height: 190px;
          border-radius: 12px;
          border: 1px solid rgba(148, 163, 184, 0.13);
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.98)
            );
        }

        .ai-card::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: var(--accent);
        }

        .ai-card.cyan {
          --accent: #22d3ee;
        }

        .ai-card.purple {
          --accent: #a78bfa;
        }

        .ai-card.red {
          --accent: #fb7185;
        }

        .ai-card.blue {
          --accent: #60a5fa;
        }

        .ai-card-header {
          min-height: 72px;
          padding: 0 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.09);
        }

        .ai-card-title {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .ai-card-title-icon {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          color: var(--accent);
          background: rgba(255, 255, 255, 0.04);
          font-size: 14px;
        }

        .ai-card-header h3 {
          margin: 0;
          font-size: 18px;
        }

        .ai-card-header > span {
          color: #71849c;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.45px;
        }

        .ai-card-content {
          padding: 22px;
        }

        .ai-card-content p {
          margin: 0;
          color: #93a5bb;
          font-size: 14px;
          line-height: 1.75;
        }

        .ai-lists-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 24px;
        }

        .ai-list-card {
          min-width: 0;
          border: 1px solid rgba(148, 163, 184, 0.13);
          border-radius: 12px;
          background:
            linear-gradient(
              145deg,
              rgba(11, 25, 44, 0.94),
              rgba(7, 17, 31, 0.98)
            );
          overflow: hidden;
        }

        .ai-list-card.risks {
          border-color: rgba(251, 113, 133, 0.17);
        }

        .ai-list-card.actions {
          border-color: rgba(52, 211, 153, 0.17);
        }

        .ai-list-card-header {
          min-height: 72px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 0 22px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.09);
        }

        .ai-list-card-header h3 {
          margin: 0;
          font-size: 19px;
        }

        .ai-list-card-header span {
          color: #71849c;
          font-size: 12px;
        }

        .ai-list {
          padding: 18px 20px 22px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .ai-list-item {
          display: flex;
          gap: 13px;
          align-items: flex-start;
          padding: 16px;
          border-radius: 9px;
          background: rgba(37, 99, 235, 0.04);
          border: 1px solid rgba(59, 130, 246, 0.1);
        }

        .ai-list-item.risk {
          background: rgba(239, 68, 68, 0.035);
          border-color: rgba(239, 68, 68, 0.1);
        }

        .ai-list-item.action {
          background: rgba(34, 197, 94, 0.035);
          border-color: rgba(34, 197, 94, 0.1);
        }

        .ai-list-icon {
          width: 32px;
          height: 32px;
          flex: 0 0 32px;
          border-radius: 8px;
          display: grid;
          place-items: center;
          font-weight: 750;
          font-size: 14px;
        }

        .ai-list-item.risk .ai-list-icon {
          background: rgba(239, 68, 68, 0.09);
          color: #fca5a5;
        }

        .ai-list-item.action .ai-list-icon {
          background: rgba(34, 197, 94, 0.09);
          color: #86efac;
        }

        .ai-list-item span {
          color: #9aacc2;
          font-size: 14px;
          line-height: 1.65;
        }

        .ai-footer-note {
          padding: 18px 20px;
          border-radius: 10px;
          background: rgba(8, 145, 178, 0.04);
          border: 1px solid rgba(34, 211, 238, 0.12);
          color: #8293aa;
          font-size: 13px;
          line-height: 1.7;
        }

        @media (max-width: 1000px) {
          .ai-analysis-grid,
          .ai-lists-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 800px) {
          .ai-sidebar {
            display: none;
          }

          .ai-main {
            margin-left: 0;
            width: 100%;
          }

          .ai-header {
            padding: 0 20px;
          }

          .ai-content {
            padding: 26px 20px 40px;
          }
        }

        @media (max-width: 520px) {
          .ai-header h1 {
            font-size: 22px;
          }

          .ai-header p {
            display: none;
          }

          .ai-title h2 {
            font-size: 26px;
          }

          .ai-title p {
            font-size: 14px;
          }

          .ai-status {
            font-size: 9px;
            padding: 8px 10px;
          }
        }
      `}</style>

      <div className="ai-page">
        <aside className="ai-sidebar">
          <div className="ai-brand">
            <img
              src={egyteraLogo}
              alt="EgyTera Volt AI"
              className="ai-logo"
            />

            <div>
              <h2>EgyTera Volt AI</h2>
              <p>ENERGY INTELLIGENCE</p>
            </div>
          </div>

          <nav className="ai-nav">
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

        <main className="ai-main">
          <header className="ai-header">
            <div>
              <h1>AI Executive Analysis</h1>

              <p>
                AI-assisted interpretation of forecast, historical
                comparisons and operational signals
              </p>
            </div>

            <div
              className={`ai-status ${
                analysisSource === 'gemini'
                  ? 'gemini'
                  : analysisSource === 'fallback'
                  ? 'fallback'
                  : 'unknown'
              }`}
            >
              {sourceLabel}
            </div>
          </header>

          <div className="ai-content">
            <div className="ai-title">
              <h2>Executive Decision Intelligence</h2>

              <p>
                Executive interpretation of the next 168 forecast hours.
              </p>
            </div>

            {error && (
              <div className="ai-error">
                {error}
              </div>
            )}

            {data?.warning && (
              <div className="ai-warning">
                <div className="ai-warning-icon">
                  !
                </div>

                <div className="ai-warning-content">
                  <strong>
                    AI Service Notice
                  </strong>

                  <span>
                    {data.warning}
                  </span>
                </div>
              </div>
            )}

            {loading ? (
              <div className="ai-loading">
                Generating executive analysis...
              </div>
            ) : data ? (
              <>
                <section className="ai-summary-card">
                  <span className="ai-summary-label">
                    {analysisSource === 'gemini'
                      ? 'GEMINI EXECUTIVE SUMMARY'
                      : 'EXECUTIVE SUMMARY'}
                  </span>

                  <h3>Executive Summary</h3>

                  <p>
                    {
                      data.executive_analysis
                        .executive_summary
                    }
                  </p>
                </section>

                <section className="ai-analysis-grid">
                  <article className="ai-card cyan">
                    <div className="ai-card-header">
                      <div className="ai-card-title">
                        <span className="ai-card-title-icon">
                          ≋
                        </span>

                        <h3>Historical Comparison</h3>
                      </div>

                      <span>Forecast vs Baseline</span>
                    </div>

                    <div className="ai-card-content">
                      <p>
                        {
                          data.executive_analysis
                            .historical_comparison
                        }
                      </p>
                    </div>
                  </article>

                  <article className="ai-card purple">
                    <div className="ai-card-header">
                      <div className="ai-card-title">
                        <span className="ai-card-title-icon">
                          ↘
                        </span>

                        <h3>Trend Analysis</h3>
                      </div>

                      <span>Demand Direction</span>
                    </div>

                    <div className="ai-card-content">
                      <p>
                        {
                          data.executive_analysis
                            .trend_analysis
                        }
                      </p>
                    </div>
                  </article>

                  <article className="ai-card red">
                    <div className="ai-card-header">
                      <div className="ai-card-title">
                        <span className="ai-card-title-icon">
                          △
                        </span>

                        <h3>Peak Analysis</h3>
                      </div>

                      <span>Maximum Demand</span>
                    </div>

                    <div className="ai-card-content">
                      <p>
                        {
                          data.executive_analysis
                            .peak_analysis
                        }
                      </p>
                    </div>
                  </article>

                  <article className="ai-card blue">
                    <div className="ai-card-header">
                      <div className="ai-card-title">
                        <span className="ai-card-title-icon">
                          ⊙
                        </span>

                        <h3>Minimum Load Analysis</h3>
                      </div>

                      <span>Low Demand Window</span>
                    </div>

                    <div className="ai-card-content">
                      <p>
                        {
                          data.executive_analysis
                            .minimum_load_analysis
                        }
                      </p>
                    </div>
                  </article>
                </section>

                <section className="ai-lists-grid">
                  <article className="ai-list-card risks">
                    <div className="ai-list-card-header">
                      <h3>Key Risks</h3>

                      <span>
                        {
                          data.executive_analysis
                            .key_risks.length
                        }{' '}
                        identified
                      </span>
                    </div>

                    <div className="ai-list">
                      {data.executive_analysis.key_risks.map(
                        (risk, index) => (
                          <div
                            className="ai-list-item risk"
                            key={`${risk}-${index}`}
                          >
                            <div className="ai-list-icon">
                              !
                            </div>

                            <span>
                              {risk}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </article>

                  <article className="ai-list-card actions">
                    <div className="ai-list-card-header">
                      <h3>Recommended Actions</h3>

                      <span>
                        {
                          data.executive_analysis
                            .recommended_actions.length
                        }{' '}
                        actions
                      </span>
                    </div>

                    <div className="ai-list">
                      {data.executive_analysis.recommended_actions.map(
                        (action, index) => (
                          <div
                            className="ai-list-item action"
                            key={`${action}-${index}`}
                          >
                            <div className="ai-list-icon">
                              ✓
                            </div>

                            <span>
                              {action}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </article>
                </section>

                <div className="ai-footer-note">
                  {analysisSource === 'gemini'
                    ? 'This page contains Gemini-assisted executive interpretation of deterministic forecast and analytical outputs. Operational decisions should remain subject to human review and domain-specific validation.'
                    : 'Gemini was unavailable for this request, so the page is displaying deterministic executive analysis generated from the validated forecast, historical comparison and recommendation outputs. Operational decisions should remain subject to human review and domain-specific validation.'}
                </div>
              </>
            ) : null}
          </div>
        </main>
      </div>
    </>
  )
}

export default AIExecutiveAnalysis