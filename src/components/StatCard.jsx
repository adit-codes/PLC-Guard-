
import {
  Database,
  Activity,
  Wrench,
} from 'lucide-react'

import '../styles/Stats.css'

// Icon mapping
const icons = {
  database: Database,
  activity: Activity,
  wrench: Wrench,
}

function StatCard({ title, value, description, icon, color }) {

  // Get the correct icon component
  const Icon = icons[icon]

  return (
    <div className="stat-card">

      {/* Card icon */}
      <div className={`stat-icon ${color}`}>
        <Icon size={22} strokeWidth={1.8} />
      </div>

      {/* Card information */}
      <div className="stat-info">

        <p className="stat-title">
          {title}
        </p>

        <h2 className="stat-value">
          {String(value).padStart(2, '0')}
        </h2>

        <p className="stat-description">
          {description}
        </p>

      </div>

    </div>
  )
}

export default StatCard
