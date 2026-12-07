
import { useMemo, useState } from 'react'
import {
  Search,
  ShieldAlert,
  AlertTriangle,
  Info,
  FileSearch,
  Clock,
  Filter,
  CheckCircle,
} from 'lucide-react'

import { auditLogs } from '../data/AuditLog'
import '../styles/AuditLog.css'

function AuditLog() {
  const [search, setSearch] = useState('')
  const [severity, setSeverity] = useState('All')

  const filteredLogs = useMemo(() => {
    return auditLogs.filter(log => {
      const matchesSearch = [
        log.tankId,
        log.tankName,
        log.plc,
        log.variable,
        log.description,
        log.file,
      ].join(' ').toLowerCase().includes(search.toLowerCase())

      const matchesSeverity =
        severity === 'All' || log.severity === severity

      return matchesSearch && matchesSeverity
    })
  }, [search, severity])

  const criticalCount = auditLogs.filter(
    log => log.severity === 'Critical'
  ).length

  const highCount = auditLogs.filter(
    log => log.severity === 'High'
  ).length

  const mediumCount = auditLogs.filter(
    log => log.severity === 'Medium'
  ).length

  const lowCount = auditLogs.filter(
    log => log.severity === 'Low'
  ).length

  function getSeverityIcon(level) {
    switch (level) {
      case 'Critical':
        return <ShieldAlert size={16} />
      case 'High':
        return <AlertTriangle size={16} />
      case 'Medium':
        return <Info size={16} />
      default:
        return <CheckCircle size={16} />
    }
  }

  return (
    <div className="audit-page">

      {/* Heading */}
      <div className="audit-heading">
        <div>
          <p>
            Track suspicious modifications
            and PLC logic changes across the plant.
          </p>
        </div>

        <div className="audit-live-status">
          <span className="live-dot"></span>
          AUDIT MONITORING
        </div>
      </div>

      {/* Summary Cards */}
      <div className="audit-stats">

        <div className="audit-stat-card">
          <div className="audit-stat-icon total">
            <FileSearch size={21} />
          </div>
          <div>
            <p>Total Events</p>
            <h3>{auditLogs.length}</h3>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon critical">
            <ShieldAlert size={21} />
          </div>
          <div>
            <p>Critical</p>
            <h3>{criticalCount}</h3>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon high">
            <AlertTriangle size={21} />
          </div>
          <div>
            <p>High Risk</p>
            <h3>{highCount}</h3>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon medium">
            <Info size={21} />
          </div>
          <div>
            <p>Medium / Low</p>
            <h3>{mediumCount + lowCount}</h3>
          </div>
        </div>

      </div>

      {/* Filters */}
      <div className="audit-toolbar">

        <div className="audit-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search tank, PLC, variable or file..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="audit-filter">
          <Filter size={16} />
          <select
            value={severity}
            onChange={e => setSeverity(e.target.value)}
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

      </div>

      {/* Audit Table */}
      <section className="audit-table-section">

        <div className="audit-table-heading">
          <div>
            <h3>Security Event History</h3>
            <p>Recorded PLC code audit events</p>
          </div>

          <span className="event-count">
            {filteredLogs.length} Events
          </span>
        </div>

        <div className="audit-table-wrapper">
          <table className="audit-table">

            <thead>
              <tr>
                <th>EVENT ID</th>
                <th>TANK / PLC</th>
                <th>VARIABLE</th>
                <th>OLD VALUE</th>
                <th>NEW VALUE</th>
                <th>SEVERITY</th>
                <th>DESCRIPTION</th>
                <th>TIMESTAMP</th>
              </tr>
            </thead>

            <tbody>
              {filteredLogs.map(log => (
                <tr key={log.id}>

                  <td className="event-id">
                    {log.id}
                  </td>

                  <td>
                    <div className="audit-tank">
                      <strong>{log.tankName}</strong>
                      <span>T-{log.tankId} · {log.plc}</span>
                    </div>
                  </td>

                  <td className="variable-name">
                    {log.variable}
                  </td>

                  <td>
                    <span className="old-value">
                      {log.oldValue}
                    </span>
                  </td>

                  <td>
                    <span className="new-value">
                      {log.newValue}
                    </span>
                  </td>

                  <td>
                    <span className={`severity-badge ${log.severity.toLowerCase()}`}>
                      {getSeverityIcon(log.severity)}
                      {log.severity}
                    </span>
                  </td>

                  <td className="audit-description">
                    <span>{log.description}</span>
                    <small>{log.file}</small>
                  </td>

                  <td className="audit-time">
                    <Clock size={13} />
                    {log.timestamp}
                  </td>

                </tr>
              ))}

              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan="8" className="audit-empty">
                    No audit events found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>
        </div>

      </section>

    </div>
  )
}

export default AuditLog
