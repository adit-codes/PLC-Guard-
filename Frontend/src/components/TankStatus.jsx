import {
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
} from 'lucide-react'

import '../styles/TankStatus.css'

function TankStatus() {

  const statuses = [
    {
      name: 'Critical',
      count: 1,
      description: 'Critical logic changes detected',
      icon: ShieldAlert,
      color: 'critical',
    },
    {
      name: 'High',
      count: 1,
      description: 'High-risk modifications detected',
      icon: AlertTriangle,
      color: 'high',
    },
    {
      name: 'Medium',
      count: 1,
      description: 'Suspicious changes detected',
      icon: AlertCircle,
      color: 'medium',
    },
    {
      name: 'Low',
      count: 1,
      description: 'Minor changes detected',
      icon: Info,
      color: 'low',
    },
    {
      name: 'No Change',
      count: 1,
      description: 'No logic changes detected',
      icon: CheckCircle,
      color: 'safe',
    },
  ]

  return (
    <section className="tank-status-section">

      <div className="section-heading">
        <div>
          <h2>Tank Security Status</h2>
          <p>Security analysis across registered tanks.</p>
        </div>
      </div>

      <div className="tank-status-grid">

        {statuses.map((status) => {
          const Icon = status.icon

          return (
            <div
              className={`status-card ${status.color}`}
              key={status.name}
            >
              <div className="status-card-top">
                <div className="status-icon">
                  <Icon size={20} />
                </div>

                <span className="status-count">
                  {String(status.count).padStart(2, '0')}
                </span>
              </div>

              <h3>{status.name}</h3>

              <p>{status.description}</p>
            </div>
          )
        })}

      </div>
    </section>
  )
}

export default TankStatus