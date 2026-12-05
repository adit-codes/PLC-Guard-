
import { useState } from 'react'
import { LogOut } from 'lucide-react'

import Sidebar from './components/Sidebar'
import StatCard from './components/StatCard'

import { dashboardStats } from './data/dashboardStats'

import './App.css'

function App() {

  const [activePage, setActivePage] = useState('Overview')

  return (
    <div className="app-layout">

      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      {/* Main Container */}
      <div className="main-container">

        {/* Header */}
        <header className="top-header">

          <div>
            <p className="header-label">
              INDUSTRIAL SECURITY MONITORING
            </p>

            <h1>{activePage}</h1>
          </div>

          <button className="logout-button">
            <LogOut size={17} />
            <span>Logout</span>
          </button>

        </header>

        {/* Dashboard Content */}
        <main className="page-content">

          {activePage === 'Overview' && (
            <>

              {/* Dashboard Heading */}
              <div className="dashboard-heading">
                <h2>Plant Overview</h2>
                <p>
                  Monitor your industrial tanks and
                  their operational status.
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

            </>
          )}

          {activePage !== 'Overview' && (
            <div className="welcome-panel">
              <h2>{activePage}</h2>
              <p>
                This section will be developed in a
                later stage.
              </p>
            </div>
          )}

        </main>

      </div>

    </div>
  )
}

export default App
