import { useEffect, useState } from 'react'
import { ArrowLeft, Clock, Flag } from 'lucide-react'

import DigitalTwin from '../components/DigitalTwin'
import { analysisStates } from '../data/analysisStates'

const FETCH_SECONDS = 60
const LEVELS = ['No change', 'Low', 'Medium', 'High', 'Critical']

function Analysis({ tankId, onBack }) {
  const [secondsLeft, setSecondsLeft] = useState(FETCH_SECONDS)
  const [decision, setDecision] = useState(null)
  const result = analysisStates.critical
  const ready = secondsLeft === 0

  useEffect(() => {
    if (secondsLeft === 0) return
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000)
    return () => clearTimeout(timer)
  }, [secondsLeft])

  function acceptChange() {
    if (window.confirm('This change is rated Critical. Accept it anyway?')) {
      setDecision('Incoming change accepted successfully.')
    }
  }

  return (
    <div className="analysis-page">
      <div className="analysis-top">
        <button type="button" className="back-button" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </button>
        <div className="countdown">
          <Clock size={18} aria-hidden="true" />
          {ready ? 'Fetch complete' : `Fetch time: ${secondsLeft} s`}
        </div>
      </div>

      <h2>Tank ID: {tankId}</h2>

      {!ready && (
        <div className="panel">
          Fetching data. The digital twin will appear when the countdown ends.
        </div>
      )}

      {ready && (
        <>
          <div className="risk-row">
            <ol className="risk-scale" aria-label="Risk level">
              {LEVELS.map((level) => (
                <li key={level} className={level === result.label ? 'current' : ''}
                  aria-current={level === result.label ? 'true' : undefined}>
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
            <DigitalTwin trusted={result.trusted} incoming={result.incoming} />
          </section>

          <section className="panel">
            <h3>Why this is {result.label.toLowerCase()}</h3>
            <p>{result.explanation}</p>
          </section>

          <section className="panel">
            <h3>Human evaluation</h3>
            {decision ? (
              <p className="success-message" role="status">{decision}</p>
            ) : (
              <div className="decision-buttons">
                <button type="button" className="revert-button"
                  onClick={() => setDecision('Reverted to the trusted code successfully.')}>
                  Revert
                </button>
                <button type="button" className="accept-button" onClick={acceptChange}>
                  Accept incoming change
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default Analysis