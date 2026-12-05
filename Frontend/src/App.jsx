import { useState } from 'react'
import { LogOut } from 'lucide-react'

import Sidebar from './components/Sidebar'
import Overview from './pages/Overview'
import TankDetails from './pages/TankDetails'
import Analysis from './pages/Analysis'

import './App.css'

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [analysisTank, setAnalysisTank] = useState(null)

  // Clicking a sidebar item also closes the analysis page
  function navigate(page) {
    setAnalysisTank(null)
    setActivePage(page)
  }

  return (
    <div className="app-layout">

      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
      />

      {/* Main section */}
      <div className="main-container">

        {/* Header */}
        <header className="top-header">

          <div>
            <p className="header-label">
              INDUSTRIAL SECURITY MONITORING
            </p>

            <h1>{analysisTank ? 'Analysis' : activePage}</h1>
          </div>

          <button className="logout-button">
            <LogOut size={17} />
            <span>Logout</span>
          </button>

        </header>

        {/* Page content */}
        <main className="page-content">

          {analysisTank ? (
            <Analysis
              tankId={analysisTank}
              onBack={() => setAnalysisTank(null)}
            />
          ) : activePage === 'Overview' ? (
            <Overview onAnalyse={setAnalysisTank} />
          ) : activePage === 'Tank Details' ? (
            <TankDetails />
          ) : (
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