
import { useState } from 'react'
import {
  RefreshCw,
  Bell,
  Palette,
  Clock,
  Save,
} from 'lucide-react'

import '../styles/Settings.css'

function Settings() {
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [refreshInterval, setRefreshInterval] = useState('60')
  const [notifications, setNotifications] = useState(true)
  const [theme, setTheme] = useState('Dark')
  const [saved, setSaved] = useState(false)

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="settings-page">

      <div className="settings-container">

        {/* Auto Refresh */}
        <div className="setting-card">
          <div className="setting-icon cyan">
            <RefreshCw size={20} />
          </div>

          <div className="setting-info">
            <h3>Auto Refresh</h3>
            <p>Automatically refresh dashboard information.</p>
          </div>

          <label className="setting-toggle">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={e => setAutoRefresh(e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>

        {/* Refresh Interval */}
        <div className="setting-card">
          <div className="setting-icon blue">
            <Clock size={20} />
          </div>

          <div className="setting-info">
            <h3>Refresh Interval</h3>
            <p>Set how frequently dashboard data refreshes.</p>
          </div>

          <select
            className="setting-select"
            value={refreshInterval}
            onChange={e => setRefreshInterval(e.target.value)}
          >
            <option value="30">30 Seconds</option>
            <option value="60">60 Seconds</option>
            <option value="120">120 Seconds</option>
          </select>
        </div>

        {/* Notifications */}
        <div className="setting-card">
          <div className="setting-icon orange">
            <Bell size={20} />
          </div>

          <div className="setting-info">
            <h3>Alert Notifications</h3>
            <p>Receive notifications for critical PLC security events.</p>
          </div>

          <label className="setting-toggle">
            <input
              type="checkbox"
              checked={notifications}
              onChange={e => setNotifications(e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>

        {/* Theme */}
        <div className="setting-card">
          <div className="setting-icon purple">
            <Palette size={20} />
          </div>

          <div className="setting-info">
            <h3>Appearance</h3>
            <p>Choose your dashboard appearance.</p>
          </div>

          <select
            className="setting-select"
            value={theme}
            onChange={e => setTheme(e.target.value)}
          >
            <option value="Dark">Dark</option>
            <option value="Light">Light</option>
          </select>
        </div>

      </div>

      <div className="settings-footer">

        <span className="settings-message" role="status">
          {saved ? 'Settings saved successfully!' : ''}
        </span>

        <button
          className="save-settings-button"
          onClick={handleSave}
        >
          <Save size={16} />
          Save Settings
        </button>

      </div>

    </div>
  )
}

export default Settings
