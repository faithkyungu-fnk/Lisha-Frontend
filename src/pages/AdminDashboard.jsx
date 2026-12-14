import { useState } from 'react'
import './AdminDashboard.css'

const navigation = [
  { id: 'overview', icon: '▦', label: 'Overview' },
  { id: 'pos', icon: '▣', label: 'POS & Sales' },
  { id: 'products', icon: '▤', label: 'Products' },
  { id: 'inventory', icon: '▥', label: 'Inventory' },
  { id: 'orders', icon: '▧', label: 'Orders' },
  { id: 'customers', icon: '♙', label: 'Customers' },
  { id: 'vet', icon: '✚', label: 'Vet Bookings' },
  { id: 'training', icon: '▣', label: 'Farmer Training' },
  { id: 'reports', icon: '▥', label: 'Reports' },
  { id: 'settings', icon: '⚙', label: 'Settings' },
]

const initialBusiness = {
  name: 'Lisha Agrivita',
  activity: 'Agricultural and veterinary supplies',
  location: '',
  address: '',
  phone: '',
  email: '',
  startDate: '2026-10-01',
  openingTime: '07:30',
  closingTime: '19:00',
  description: 'Grow. Protect. Thrive.',
}

function readBusiness() {
  try {
    const saved = localStorage.getItem('lisha-business-settings')
    return saved ? { ...initialBusiness, ...JSON.parse(saved) } : initialBusiness
  } catch {
    return initialBusiness
  }
}

function MetricCard({ label, value, note, icon }) {
  return (
    <article className="admin-metric">
      <div className="metric-top">
        <span>{label}</span>
        <span className="metric-icon">{icon}</span>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  )
}

function Overview() {
  return (
    <>
      <div className="admin-welcome">
        <div>
          <span className="admin-eyebrow">BUSINESS OVERVIEW</span>
          <h2>Welcome back, Administrator</h2>
          <p>Here is what's happening at your business today.</p>
        </div>
        <span className="admin-date">
          {new Date().toLocaleDateString('en-KE', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </span>
      </div>

      <div className="admin-metrics">
        <MetricCard label="Today's Sales" value="KSh 0.00" note="Sales recorded today" icon="↗" />
        <MetricCard label="Total Orders" value="0" note="Orders received today" icon="▤" />
        <MetricCard label="Products" value="0" note="Products in catalogue" icon="▦" />
        <MetricCard label="Low Stock" value="0" note="Products requiring attention" icon="!" />
      </div>

      <div className="admin-content-grid">
        <section className="admin-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Activity</h3>
              <p>Your latest business transactions</p>
            </div>
          </div>
          <div className="admin-empty">
            <span>▤</span>
            <strong>No transactions yet</strong>
            <p>Sales and orders will appear here when recorded.</p>
          </div>
        </section>

        <section className="admin-panel">
          <div className="panel-heading">
            <div>
              <h3>Stock Overview</h3>
              <p>Inventory requiring attention</p>
            </div>
          </div>
          <div className="admin-empty">
            <span>▥</span>
            <strong>No stock alerts</strong>
            <p>Inventory alerts will appear here.</p>
          </div>
        </section>
      </div>
    </>
  )
}

function Settings() {
  const [business, setBusiness] = useState(readBusiness)
  const [message, setMessage] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setBusiness(current => ({ ...current, [name]: value }))
    setMessage('')
  }

  function saveSettings(event) {
    event.preventDefault()

    if (!business.name.trim()) {
      setMessage('Business name is required.')
      return
    }

    if (business.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(business.email)) {
      setMessage('Enter a valid email address.')
      return
    }

    localStorage.setItem('lisha-business-settings', JSON.stringify(business))
    setMessage('Business settings saved successfully.')
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">BUSINESS CONFIGURATION</span>
          <h2>Settings</h2>
          <p>Manage the information displayed across your business.</p>
        </div>
      </div>

      <form className="admin-panel admin-settings-form" onSubmit={saveSettings}>
        <div className="settings-section">
          <h3>Business Information</h3>
          <p>General information about your business.</p>

          <div className="admin-form-grid">
            <label>
              Business name
              <input name="name" value={business.name} onChange={updateField} required />
            </label>

            <label>
              Business activity
              <input name="activity" value={business.activity} onChange={updateField} />
            </label>

            <label>
              Business start date
              <input type="date" name="startDate" value={business.startDate} onChange={updateField} />
            </label>

            <label>
              Business description
              <input name="description" value={business.description} onChange={updateField} />
            </label>
          </div>
        </div>

        <div className="settings-section">
          <h3>Contact Information</h3>
          <p>How customers can reach your business.</p>

          <div className="admin-form-grid">
            <label>
              Phone number
              <input name="phone" value={business.phone} onChange={updateField} placeholder="+254..." />
            </label>

            <label>
              Business email
              <input type="email" name="email" value={business.email} onChange={updateField} />
            </label>
          </div>
        </div>

        <div className="settings-section">
          <h3>Business Location</h3>
          <p>Where customers can find your business.</p>

          <div className="admin-form-grid">
            <label>
              Location / Town
              <input name="location" value={business.location} onChange={updateField} />
            </label>

            <label>
              Physical address / Landmark
              <input name="address" value={business.address} onChange={updateField} />
            </label>
          </div>
        </div>

        <div className="settings-section">
          <h3>Operating Hours</h3>
          <p>Set your normal business opening and closing times.</p>

          <div className="admin-form-grid">
            <label>
              Opening time
              <input type="time" name="openingTime" value={business.openingTime} onChange={updateField} />
            </label>

            <label>
              Closing time
              <input type="time" name="closingTime" value={business.closingTime} onChange={updateField} />
            </label>
          </div>
        </div>

        {message && (
          <p className={message.includes('successfully') ? 'admin-success' : 'admin-error'}>
            {message}
          </p>
        )}

        <div className="settings-actions">
          <button type="submit" className="admin-primary-button">
            Save Changes
          </button>
        </div>
      </form>
    </>
  )
}

function PlaceholderSection({ title }) {
  return (
    <div className="admin-panel admin-coming-soon">
      <span>▦</span>
      <h3>{title}</h3>
      <p>This section will be implemented in the next development stage.</p>
    </div>
  )
}

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const activeItem = navigation.find(item => item.id === activeSection)

  function renderSection() {
    if (activeSection === 'overview') return <Overview />
    if (activeSection === 'settings') return <Settings />

    return <PlaceholderSection title={activeItem?.label || 'Dashboard'} />
  }

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <button
          className="admin-mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="admin-brand">
          <div className="admin-brand-mark">L</div>
          <div>
            <strong>LISHA</strong>
            <span>AGRIVITA ADMIN</span>
          </div>
        </div>

        <div className="admin-nav-label">WORKSPACE</div>

        <nav className="admin-navigation">
          {navigation.map(item => (
            <button
              key={item.id}
              className={`admin-nav-item ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveSection(item.id)
                setSidebarOpen(false)
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <span className="admin-status-dot" />
          <span>Admin workspace</span>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            ☰
          </button>

          <div className="admin-breadcrumb">
            <span>Admin</span>
            <span>/</span>
            <strong>{activeItem?.label}</strong>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Business Manager</span>
            </div>
          </div>
        </header>

        <div className="admin-page-content">
          {renderSection()}
        </div>
      </main>
    </div>
  )
}