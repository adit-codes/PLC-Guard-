
import {
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
} from 'lucide-react';

import '../styles/TankStatus.css';

function TankStatus({ tanks = [], onAnalyse }) {
  const statusGroups = [
    {
      name: 'Critical',
      description: 'Critical logic changes detected',
      icon: ShieldAlert,
      color: 'critical',
    },
    {
      name: 'High',
      description: 'High-risk modifications detected',
      icon: AlertTriangle,
      color: 'high',
    },
    {
      name: 'Medium',
      description: 'Suspicious changes detected',
      icon: AlertCircle,
      color: 'medium',
    },
    {
      name: 'Low',
      description: 'Minor changes detected',
      icon: Info,
      color: 'low',
    },
    {
      name: 'No Change',
      description: 'No logic changes detected',
      icon: CheckCircle,
      color: 'safe',
    },
    {
      name: 'Loading',
      description: 'Waiting for the latest PLC analysis',
      icon: Info,
      color: 'unavailable',
    },
    {
      name: 'Unavailable',
      description: 'No current PLC analysis is available',
      icon: Info,
      color: 'unavailable',
    },
  ];

  const statuses = statusGroups.map((group) => ({
    ...group,
    tanks: tanks.filter((tank) => tank.status === group.name),
  }))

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

                {status.tanks.map((tank) => (
                  <div className="status-tank-row" key={tank.id}>

                    <span className="tank-id">
                      T-{tank.id}
                    </span>

                    <button
                      type="button"
                      className="analyse-button"
                      onClick={() => onAnalyse?.(tank.id)}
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
