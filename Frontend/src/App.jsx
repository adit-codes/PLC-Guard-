import { useState } from 'react'
import { LogOut } from 'lucide-react'

import Sidebar from './components/Sidebar'
import Overview from './pages/Overview'
import TankDetails from './pages/TankDetails'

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

      {/* Main section */}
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

        {/* Page content */}
        <main className="page-content">

          {activePage === 'Overview' && <Overview />}

          {activePage === 'Tank Details' && <TankDetails />}

          {activePage !== 'Overview' && activePage !== 'Tank Details' && (
            <div className="welcome-panel">
              <h2>{activePage}</h2>

              <p>
                This section will be developed in a later stage.
              </p>
            </div>
          )}

        </main>

      </div>

    </div>
  )
}

export default App