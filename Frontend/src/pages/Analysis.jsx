import { useState } from 'react'
import { ArrowLeft, Flag } from 'lucide-react'

import DigitalTwin from '../components/DigitalTwin'
import ScanTimer from '../components/ScanTimer'
import { analysisStates, tankStates } from '../data/analysisStates'
import '../styles/Analysis.css'

const LEVELS = ['No change', 'Low', 'Medium', 'High', 'Critical']

function Analysis({ tankId, onBack }) {
  const [decision, setDecision] = useState(null)

  // Accepts "5001" or "T-5001"
  const id = String(tankId).replace(/\D/g, '')
  const stateKey = tankStates[id] ?? 'none'
  const result = analysisStates[stateKey]

  const hasChange = stateKey !== 'none'
  const isSevere = stateKey === 'high' || stateKey === 'critical'

  function acceptChange() {
    if (
      !isSevere ||
      window.confirm(`This change is rated ${result.label}. Accept it anyway?`)
    ) {
      setDecision('Incoming change accepted successfully.')
    }
  }

  return (
    <div className="analysis-page">
      <div className="analysis-top">
        <button type="button" className="back-button" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </button>
        <ScanTimer />
      </div>

      <h2>Tank ID: {id}</h2>
      <h3 className="status-title">Tank security status</h3>

      <div className="risk-row">
        <ol className="risk-scale" aria-label="Risk level">
          {LEVELS.map((level) => (
            <li
              key={level}
              className={level === result.label ? 'current' : ''}
              aria-current={level === result.label ? 'true' : undefined}
            >
              {level}
            </li>
          ))}
        </ol>
        <span className="risk-flag">
          <Flag size={16} aria-hidden="true" /> {result.flag}
        </span>
      </div>

      <section className="panel">
        <h3>Digital twin</h3>
        <DigitalTwin
          trusted={result.trusted}
          incoming={result.incoming}
          danger={isSevere}
        />
      </section>

      <section className="panel">
        <h3>Why this is {result.label.toLowerCase()}</h3>
        <p>{result.explanation}</p>
      </section>

      {hasChange && (
        <section className="panel">
          <h3>Human evaluation</h3>
          {decision ? (
            <p className="success-message" role="status">{decision}</p>
          ) : (
            <div className="decision-buttons">
              <button
                type="button"
                className="revert-button"
                onClick={() => setDecision('Reverted to the trusted code successfully.')}
              >
                Revert
              </button>
              <button type="button" className="accept-button" onClick={acceptChange}>
                Accept incoming change
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default Analysis