import StatCard from '../components/StatCard'
import TankStatus from '../components/TankStatus'
import { dashboardStats } from '../data/dashboardStats'
import PlantMap from '../components/PlantMap'

function Overview() {
  return (
    <div className="overview-page">

      {/* Dashboard heading */}
      <div className="dashboard-heading">
        <h2>Plant Overview</h2>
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
      <div className="overview-bottom">
     <TankStatus />
     <PlantMap />
    </div>

    </div>
  )
}

export default Overview