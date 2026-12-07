
import {
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
} from 'lucide-react';

import '../styles/TankStatus.css';

function TankStatus({ onAnalyse }) {
  const statuses = [
    {
      name: 'Critical',
      description: 'Critical logic changes detected',
      icon: ShieldAlert,
      color: 'critical',
      tanks: ['5001'],
    },
    {
      name: 'High',
      description: 'High-risk modifications detected',
      icon: AlertTriangle,
      color: 'high',
      tanks: ['5005'],
    },
    {
      name: 'Medium',
      description: 'Suspicious changes detected',
      icon: AlertCircle,
      color: 'medium',
      tanks: ['5003'],
    },
    {
      name: 'Low',
      description: 'Minor changes detected',
      icon: Info,
      color: 'low',
      tanks: ['5004'],
    },
    {
      name: 'No Change',
      description: 'No logic changes detected',
      icon: CheckCircle,
      color: 'safe',
      tanks: ['5002', '5006', '5007'],
    },
  ];

  return (
    <section className="tank-status-section">

      <div className="section-heading">
        <h2>Tank Security Status</h2>
        <p>Security analysis across registered tanks.</p>
      </div>

      <div className="tank-status-grid">

        {statuses.map((status) => {
          const Icon = status.icon;

          return (
            <div
              className={`status-card ${status.color}`}
              key={status.name}
            >

              {/* Category heading */}
              <div className="status-card-header">

                <div className="status-category">
                  <Icon size={19} />

                  <h3>{status.name}</h3>
                </div>

                <span className="status-count">
                  {String(status.tanks.length).padStart(2, '0')}
                </span>

              </div>

              <p className="status-description">
                {status.description}
              </p>

              {/* Individual tanks */}
              <div className="status-tank-list">

                {status.tanks.map((tankId) => (
                  <div className="status-tank-row" key={tankId}>

                    <span className="tank-id">
                      T-{tankId}
                    </span>

                    <button
                      type="button"
                      className="analyse-button"
                      onClick={() => onAnalyse?.(tankId)}
                    >
                      Analyse
                      <span>→</span>
                    </button>

                  </div>
                ))}

              </div>

            </div>
          );
        })}

      </div>
    </section>
  );
}

export default TankStatus;
