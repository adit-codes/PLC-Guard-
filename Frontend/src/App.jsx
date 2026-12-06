
import { useState } from 'react'
import { LogOut } from 'lucide-react'

import Sidebar from './components/Sidebar'
import Overview from './pages/Overview'
import TankDetails from './pages/TankDetails'
import Analysis from './pages/Analysis'
import TankInstallation from './pages/TankInstallation'
import AuditLog from './pages/AuditLog'
import Settings from './pages/Settings'

import { tanks as initialTanks } from './data/tanks'

import './App.css'

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [analysisTank, setAnalysisTank] = useState(null)

  const [installedTanks, setInstalledTanks] = useState(initialTanks)

  function navigate(page) {
    setAnalysisTank(null)
    setActivePage(page)
  }

  function handleInstallTank(newTank, codeFile) {
    setInstalledTanks(prev => [...prev, newTank])

    console.log('PLC code selected:', codeFile.name)
  }

  return (
    <div className="app-layout">

      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
      />

      <div className="main-container">

        <header className="top-header">

          <div>
            <p className="header-label">
              INDUSTRIAL SECURITY MONITORING
            </p>

            <h1>
              {activePage === 'Overview'
                ? 'Plant Overview'
                : analysisTank
                  ? `Tank ${analysisTank} Analysis`
                  : activePage}
            </h1>
          </div>

          <button className="logout-button">
            <LogOut size={17} />
            <span>Logout</span>
          </button>

        </header>

        <main className="page-content">

          {analysisTank ? (

            <Analysis
              tankId={analysisTank}
              onBack={() => setAnalysisTank(null)}
            />

          ) : activePage === 'Overview' ? (

            <Overview
              onAnalyse={setAnalysisTank}
              tanks={installedTanks}
            />

          ) : activePage === 'Tank Details' ? (

            <TankDetails
              tanks={installedTanks}
              setTanks={setInstalledTanks}
            />

          ) : activePage === 'Tank Installation' ? (

            <TankInstallation
              tanks={installedTanks}
              onInstall={handleInstallTank}
            />

          ) : activePage === 'Audit & Log' ? (

            <AuditLog />

          ) : activePage === 'Settings' ? (

            <Settings />
          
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
