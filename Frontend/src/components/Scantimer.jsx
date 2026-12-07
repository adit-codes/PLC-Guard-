import { useEffect, useState } from 'react'

const INTERVAL = 60
const RADIUS = 26
const LENGTH = 2 * Math.PI * RADIUS

// Based on the clock, so it does not restart when you leave and reopen the page
const getSecondsLeft = () => INTERVAL - (Math.floor(Date.now() / 1000) % INTERVAL)

function ScanTimer() {
  const [secondsLeft, setSecondsLeft] = useState(getSecondsLeft)

  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft(getSecondsLeft()), 250)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="scan-timer" role="timer">
      <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
        <circle className="scan-track" cx="32" cy="32" r={RADIUS} />
        <circle
          className="scan-progress"
          cx="32"
          cy="32"
          r={RADIUS}
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - secondsLeft / INTERVAL)}
          transform="rotate(-90 32 32)"
        />
        <text x="32" y="37" textAnchor="middle">{secondsLeft}</text>
      </svg>
      <div>
        <p className="scan-label">Next analysis in</p>
        <p className="scan-value">{secondsLeft} seconds</p>
      </div>
    </div>
  )
}

export default ScanTimer