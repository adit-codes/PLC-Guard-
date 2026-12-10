
import { useState } from 'react'
import { ArrowLeft, Clock, Flag } from 'lucide-react'

import DigitalTwin from '../components/DigitalTwin'
import '../styles/Analysis.css'

const LEVELS = ['No change', 'Low', 'Medium', 'High', 'Critical']

// Illustrative Digital Twin levels based on backend analysis.
const TWIN_LEVELS = {
  'No change': { trusted: 55, incoming: 55 },
  Low: { trusted: 50, incoming: 55 },
  Medium: { trusted: 50, incoming: 65 },
  High: { trusted: 50, incoming: 80 },
  Critical: { trusted: 50, incoming: 95 },
}

function formatTime(value) {
  if (!value) return 'Unknown'

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString()
}

function getRiskLevel(risk, hasChange) {
  // No detected program changes means both tanks stay equal.
  if (!hasChange) return 'No change'

  const value = risk?.risk_level?.trim().toLowerCase()

  const normalized = {
    none: 'No change',
    'no change': 'No change',
    unchanged: 'No change',
    low: 'Low',
    medium: 'Medium',
    moderate: 'Medium',
    high: 'High',
    critical: 'Critical',
  }

  return normalized[value] || 'Unknown'
}

function Analysis({
  tankId,
  plc = 'PLC-1',
  analysis = null,
  loading = false,
  error = '',
  onBack,
}) {
  const [decision, setDecision] = useState(null)

  const risk = analysis?.risk_assessment
  const changes = analysis?.comparison?.changes || []

  const totalChanges =
    analysis?.comparison?.summary?.total_changes ?? changes.length

  const hasChange = Number(totalChanges) > 0 || changes.length > 0

  const riskLevel = getRiskLevel(risk, hasChange)

  const twinLevels =
    TWIN_LEVELS[riskLevel] || TWIN_LEVELS['No change']

  const isSevere = riskLevel === 'High' || riskLevel === 'Critical'

  function acceptChange() {
    if (
      !isSevere ||
      window.confirm(
        `This change is rated ${riskLevel}. Accept it anyway?`
      )
    ) {
      setDecision('Incoming change accepted successfully.')
    }
  }

  function revertChange() {
    setDecision('Reverted to the trusted code successfully.')
  }

  return (
    <div className="analysis-page">

      {/* Header */}
      <div className="analysis-top">
        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </button>

        <div className="analysis-refresh" role="status">
          <span className="refresh-dot" />
          Updates automatically
        </div>
      </div>

      <h2>Tank ID: {tankId}</h2>
      <p className="analysis-plc">PLC: {plc}</p>

      {/* Error state */}
      {error && (
        <div
          className="analysis-message analysis-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Loading state */}
      {loading && !analysis && (
        <div className="analysis-message" role="status">
          Loading PLC analysis…
        </div>
      )}

      {/* Unavailable state */}
      {!loading && !analysis && !error && (
        <div className="analysis-message" role="status">
          No live analysis is available yet. Upload a trusted
          baseline and make sure the fetcher is running.
        </div>
      )}

      {/* Analysis content */}
      {analysis && (
        <>
          {/* Five-level risk scale */}
          <div className="risk-row">
            <ol className="risk-scale" aria-label="Risk level">
              {LEVELS.map((level) => (
                <li
                  key={level}
                  className={
                    level === riskLevel ? 'current' : ''
                  }
                  aria-current={
                    level === riskLevel ? 'true' : undefined
                  }
                >
                  {level}
                </li>
              ))}
            </ol>

            <span className={`risk-flag ${riskLevel.toLowerCase().replaceAll(' ', '-')}`}>
              <Flag size={17} aria-hidden="true" />
              {riskLevel}
            </span>
          </div>

          {/* Last analyzed */}
          <p className="analysis-updated">
            <Clock size={15} aria-hidden="true" />
            Last analyzed: {formatTime(analysis.analyzed_at)}
          </p>

          {/* Digital Twin */}
          <section className="analysis-panel">
            <h3>Digital Twin</h3>

            <DigitalTwin
              trusted={{ level: twinLevels.trusted }}
              incoming={{ level: twinLevels.incoming }}
            />
          </section>

          {/* Risk explanation */}
          <section className="analysis-panel">
            <h3>
              Why this is {riskLevel}
            </h3>

            <p className="analysis-reason">
              {risk?.reason ||
                'No risk explanation was returned by the backend.'}
            </p>
          </section>

          {/* Detected changes */}
          <section className="analysis-panel">
            <h3>Detected Changes</h3>

            {changes.length ? (
              <ul className="analysis-list">
                {changes.map((change, index) => (
                  <li key={`${change.location}-${index}`}>
                    <strong>{change.type}</strong>

                    <span>{change.location}</span>

                    <p>
                      Trusted: {change.old_value ?? '—'}
                    </p>

                    <p>
                      Live: {change.new_value ?? '—'}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                No differences from the trusted baseline.
              </p>
            )}
          </section>

          {/* Human evaluation */}
          {hasChange && (
            <section className="analysis-panel">
              <h3>Human Evaluation</h3>

              <p>
                Review the detected changes before proceeding.
              </p>

              {decision ? (
                <p
                  className="success-message"
                  role="status"
                >
                  {decision}
                </p>
              ) : (
                <div className="decision-buttons">
                  <button
                    type="button"
                    className="revert-button"
                    onClick={revertChange}
                  >
                    Revert
                  </button>

                  <button
                    type="button"
                    className="accept-button"
                    onClick={acceptChange}
                  >
                    Accept incoming change
                  </button>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  )
}

export default Analysis
