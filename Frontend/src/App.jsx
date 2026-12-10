
import { useEffect, useState } from 'react'
import { LogOut } from 'lucide-react'

import Sidebar from './components/Sidebar'
import Overview from './pages/Overview'
import TankDetails from './pages/TankDetails'
import Analysis from './pages/Analysis'
import TankInstallation from './pages/TankInstallation'
import AuditLog from './pages/AuditLog'
import Settings from './pages/Settings'

import {
  normalizePlcId,
  statusFromAnalysis,
  tanks as initialTanks,
  tanksWithAnalysisStatuses,
} from './data/tanks'
import { apiRequest } from './api'

import './App.css'

const ANALYSIS_REFRESH_MS = 5000
const REAL_PLC_KEY = 'plc1'

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [analysisTank, setAnalysisTank] = useState(null)

  const [installedTanks, setInstalledTanks] = useState(initialTanks)
  const [analysesByPlc, setAnalysesByPlc] = useState({})
  const [loadedPlcSet, setLoadedPlcSet] = useState('')

  const monitoredPlcs = [...new Set(
    installedTanks.map(tank => tank.plc?.trim()).filter(Boolean),
  )].sort()
  const monitoredPlcSet = JSON.stringify(monitoredPlcs)
  const analysisPlcs = monitoredPlcs.filter(plc => normalizePlcId(plc) === REAL_PLC_KEY)

  useEffect(() => {
    let active = true
    let refreshTimer
    const plcsToRefresh = analysisPlcs

    async function refreshAnalyses() {
      const results = await Promise.all(plcsToRefresh.map(async plc => {
        try {
          const analysis = await apiRequest(
            `/api/analysis/latest?plc=${encodeURIComponent(plc)}`,
          )
          return [normalizePlcId(plc), { analysis, error: '' }]
        } catch (error) {
          return [normalizePlcId(plc), { analysis: null, error: error.message }]
        }
      }))

      if (active) {
        setAnalysesByPlc(Object.fromEntries(results))
        setLoadedPlcSet(monitoredPlcSet)
        refreshTimer = window.setTimeout(refreshAnalyses, ANALYSIS_REFRESH_MS)
      }
    }

    refreshAnalyses()
    return () => {
      active = false
      window.clearTimeout(refreshTimer)
    }
  }, [monitoredPlcSet])

  function navigate(page) {
    setAnalysisTank(null)
    setActivePage(page)
  }

  async function handleInstallTank(newTank, codeFile) {
    await saveTrustedProgram(newTank, codeFile)
    setInstalledTanks(prev => [...prev, newTank])
  }

  async function saveTrustedProgram(tank, codeFile) {
    const formData = new FormData()
    formData.append('approved_file', codeFile)
    formData.append('plc', tank.plc)

    await apiRequest('/api/approved-program', {
      method: 'POST',
      body: formData,
    })
  }

  async function handleUpdateTrustedCode(tank, codeFile) {
    await saveTrustedProgram(tank, codeFile)
    setInstalledTanks(current => current.map(existing => (
      existing.id === tank.id
        ? { ...existing, trustedCode: codeFile.name }
        : existing
    )))
  }

  const selectedTank = installedTanks.find(tank => tank.id === analysisTank)
  const displayTanks = tanksWithAnalysisStatuses(
    installedTanks,
    analysesByPlc,
    loadedPlcSet !== monitoredPlcSet,
  )
  const selectedAnalysisState = selectedTank
    ? analysesByPlc[normalizePlcId(selectedTank.plc)]
    : null
  const selectedAnalysis = statusFromAnalysis(selectedAnalysisState?.analysis) === 'Unavailable'
    ? null
    : selectedAnalysisState?.analysis || null
  const selectedAnalysisError = selectedAnalysisState?.error
    || (selectedAnalysisState?.analysis && !selectedAnalysis
      ? 'The latest PLC analysis is unavailable or stale. Waiting for a fresh result.'
      : '')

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
              key={`${analysisTank}-${selectedTank?.plc || 'PLC-1'}`}
              tankId={analysisTank}
              plc={selectedTank?.plc || 'PLC-1'}
              analysis={selectedAnalysis}
              loading={loadedPlcSet !== monitoredPlcSet && !selectedAnalysisState}
              error={selectedAnalysisError}
              onBack={() => setAnalysisTank(null)}
            />

          ) : activePage === 'Overview' ? (

            <Overview
              onAnalyse={setAnalysisTank}
              tanks={displayTanks}
            />

          ) : activePage === 'Tank Details' ? (

            <TankDetails
              tanks={displayTanks}
              onUpdateCode={handleUpdateTrustedCode}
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
