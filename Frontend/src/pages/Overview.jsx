import StatCard from '../components/StatCard'
import TankStatus from '../components/TankStatus'
import { dashboardStats } from '../data/dashboardStats'

function Overview() {
  return (
    <div className="overview-page">

      {/* Dashboard heading */}
      <div className="dashboard-heading">
        <h2>Plant Overview</h2>
        <p>
          Monitor your industrial tanks and their operational status.
        </p>
      </div>

      {/* Statistics */}
      <section className="stats-grid">
        {dashboardStats.map((stat) => (
          <StatCard
            key={stat.id}
            title={stat.title}
            value={stat.value}
            description={stat.description}
            icon={stat.icon}
            color={stat.color}
          />
        ))}
      </section>

      {/* Tank status section */}
      <TankStatus />

    </div>
  )
}

export default Overview