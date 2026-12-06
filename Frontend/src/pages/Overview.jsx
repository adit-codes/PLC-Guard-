import StatCard from '../components/StatCard'
import TankStatus from '../components/TankStatus'
import PlantMap from '../components/PlantMap'

import { dashboardStats } from '../data/dashboardStats';

function Overview({ onAnalyse }) {
  return (
    <div className="overview-page">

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


      {/* Tank Security Status + Plant Map */}
    <div className="overview-bottom">
        <TankStatus onAnalyse={onAnalyse} />
        <PlantMap onAnalyse={onAnalyse} />
    </div>

    </div>
  );
}

export default Overview