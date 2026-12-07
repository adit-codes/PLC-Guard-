import { ArrowLeft, Clock, Flag, RefreshCw } from 'lucide-react'

import '../styles/Analysis.css'

function formatTime(value) {
  if (!value) return 'Unknown'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

function Analysis({ tankId, plc = 'PLC-1', analysis = null, loading = false, error = '', onBack }) {
  const risk = analysis?.risk_assessment
  const riskClass = risk?.risk_level?.toLowerCase().replaceAll(' ', '-') || 'unknown'
  const changes = analysis?.comparison?.changes || []
  const findings = analysis?.security_findings?.findings || []

  return (
    <div className="analysis-page">
      <div className="analysis-top">
        <button type="button" className="back-button" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </button>
        <div className="analysis-refresh" role="status">
          <RefreshCw size={15} aria-hidden="true" /> Updates automatically
        </div>
      </div>

      <h2>Tank ID: {tankId}</h2>
      <p className="analysis-plc">PLC: {plc}</p>

      {error && (
        <div className="analysis-message analysis-error" role="alert">
          {error}
        </div>
      )}

      {loading && !analysis && (
        <div className="analysis-message" role="status">Loading PLC analysis…</div>
      )}

      {!loading && !analysis && !error && (
        <div className="analysis-message" role="status">
          No live analysis is available yet. Upload a trusted baseline and make sure the fetcher is running.
        </div>
      )}

      {analysis && (
        <>
          <div className={`analysis-risk ${riskClass}`}>
            <div>
              <span className="analysis-label">Risk assessment</span>
              <strong>{risk?.risk_level || 'Unknown'}</strong>
            </div>
            <span className="analysis-risk-score">
              <Flag size={17} aria-hidden="true" /> Score {risk?.risk_score ?? '—'} / 4
            </span>
          </div>

          <p className="analysis-updated">
            <Clock size={15} aria-hidden="true" />
            Last analyzed: {formatTime(analysis.analyzed_at)}
          </p>

          <section className="analysis-panel">
            <h3>Summary</h3>
            <div className="analysis-metrics">
              <div><span>Program changes</span><strong>{analysis.comparison?.summary?.total_changes ?? 0}</strong></div>
              <div><span>Security findings</span><strong>{analysis.security_findings?.total_findings ?? findings.length}</strong></div>
              <div><span>CFG nodes</span><strong>{analysis.control_flow_graph?.node_count ?? 0}</strong></div>
              <div><span>DDG nodes</span><strong>{analysis.data_dependency_graph?.node_count ?? 0}</strong></div>
            </div>
            <p className="analysis-reason">{risk?.reason || 'No risk explanation was returned.'}</p>
          </section>

          <section className="analysis-panel">
            <h3>Detected changes</h3>
            {changes.length ? (
              <ul className="analysis-list">
                {changes.map((change, index) => (
                  <li key={`${change.location}-${index}`}>
                    <strong>{change.type}</strong>
                    <span>{change.location}</span>
                    <p>Trusted: {change.old_value ?? '—'}</p>
                    <p>Live: {change.new_value ?? '—'}</p>
                  </li>
                ))}
              </ul>
            ) : <p>No differences from the trusted baseline.</p>}
          </section>

          <section className="analysis-panel">
            <h3>Security findings</h3>
            {findings.length ? (
              <ul className="analysis-list">
                {findings.map((finding, index) => (
                  <li key={`${finding.type}-${index}`}>
                    <strong>{finding.severity || finding.type}</strong>
                    <p>{finding.description || finding.new_value || finding.type}</p>
                  </li>
                ))}
              </ul>
            ) : <p>No suspicious logic patterns were found.</p>}
          </section>
        </>
      )}
    </div>
  )
}

export default Analysis
