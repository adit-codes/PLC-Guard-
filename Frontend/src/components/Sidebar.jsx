
import {
  ShieldCheck,
  LayoutDashboard,
  Database,
  PlusSquare,
  ClipboardList,
  Settings,
} from 'lucide-react'

import '../styles/Sidebar.css'

function Sidebar({ activePage, onNavigate }) {

  const menuItems = [
    {
      name: 'Overview',
      icon: LayoutDashboard,
    },
    {
      name: 'Tank Details',
      icon: Database,
    },
    {
      name: 'Tank Installation',
      icon: PlusSquare,
    },
    {
      name: 'Audit & Logs',
      icon: ClipboardList,
    },
  ]

  return (
    <aside className="sidebar">

      {/* Branding */}
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ShieldCheck size={27} />
        </div>

        <div>
          <h2>PLC CODE GUARD</h2>
          <p>GUARD YOUR TANK</p>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="sidebar-navigation">

        <p className="sidebar-label">MAIN MENU</p>

        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => onNavigate(item.name)}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{item.name}</span>
            </button>
          )
        })}

      </nav>

      {/* Bottom Settings */}
      <div className="sidebar-bottom">

        <button
          className={`nav-item ${
            activePage === 'Settings' ? 'active' : ''
          }`}
          onClick={() => onNavigate('Settings')}
        >
          <Settings size={19} strokeWidth={1.8} />
          <span>Settings</span>
        </button>

        <div className="sidebar-footer">
          <span className="footer-dot"></span>
          <span>PLC SECURITY SYSTEM</span>
        </div>

      </div>

    </aside>
  )
}

export default Sidebar
