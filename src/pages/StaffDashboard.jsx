import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Stethoscope,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AdminPosSection from '../components/admin/AdminPosSection'
import StaffOrdersSection from '../components/staff/StaffOrdersSection'
import VeterinaryManagementSection from '../components/veterinary/VeterinaryManagementSection'
import './AdminDashboard.css'
import './StaffDashboard.css'

const NAVIGATION = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'pos', label: 'POS & Sales', icon: ShoppingCart },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'vet', label: 'Vet Bookings', icon: Stethoscope },
]

function getDisplayName(user) {
  return (
    user?.full_name ||
    user?.name ||
    user?.email ||
    user?.phone ||
    'Staff member'
  )
}

function Overview({ user, onNavigate }) {
  return (
    <section className="staff-overview">
      <div className="staff-welcome">
        <div>
          <span className="staff-eyebrow">STAFF WORKSPACE</span>
          <h2>Welcome, {getDisplayName(user).split(' ')[0]}</h2>
          <p>Manage walk-in sales and serve customers collecting their online orders.</p>
        </div>
        <div className="staff-role-label">Staff account</div>
      </div>

      <div className="staff-metrics">
        <article className="staff-metric">
          <span>Point of Sale</span>
          <strong><ShoppingCart size={22} /></strong>
          <small>Record in-person sales</small>
          <button type="button" onClick={() => onNavigate('pos')}>Open POS</button>
        </article>
        <article className="staff-metric">
          <span>Order management</span>
          <strong><ClipboardList size={22} /></strong>
          <small>View orders available to staff</small>
          <button type="button" onClick={() => onNavigate('orders')}>View orders</button>
        </article>
        <article className="staff-metric">
          <span>Customer collections</span>
          <strong><Package size={22} /></strong>
          <small>Confirm paid online pickups</small>
          <button type="button" onClick={() => onNavigate('orders')}>Manage collections</button>
        </article>
      </div>

      <div className="staff-panel staff-responsibilities">
        <div className="staff-panel-heading">
          <div>
            <h3>Your workspace</h3>
            <p>Tools available to your staff account.</p>
          </div>
        </div>
        <div className="staff-responsibility-grid">
          <div>
            <ShoppingCart size={19} />
            <strong>Point of Sale</strong>
            <p>Create in-person orders, record supported payments and issue receipts.</p>
          </div>
          <div>
            <ClipboardList size={19} />
            <strong>Staff orders</strong>
            <p>Access your POS orders and online orders ready for customer collection.</p>
          </div>
          <div>
            <Package size={19} />
            <strong>Collection handover</strong>
            <p>Record collection only after the paid order has physically been handed over.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function StaffDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Keep the open section in the address bar so a page refresh stays on it.
  const requestedSection = location.pathname
    .replace(/^\/staff\/?/, '')
    .split('/')[0]
  const activeSection = NAVIGATION.some((item) => item.id === requestedSection)
    ? requestedSection
    : 'overview'
  const [logoutError, setLogoutError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  const activeLabel =
    NAVIGATION.find((item) => item.id === activeSection)?.label || 'Overview'

  const handleLogout = async () => {
    setLogoutError('')
    setLoggingOut(true)

    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(error?.message || 'Could not sign out. Please try again.')
    } finally {
      setLoggingOut(false)
    }
  }

  const navigateTo = (section) => {
    setSidebarOpen(false)
    setLogoutError('')
    navigate(section === 'overview' ? '/staff' : `/staff/${section}`)
  }

  return (
    <div className="admin-layout staff-layout">
      {sidebarOpen && (
        <button
          type="button"
          className="staff-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? 'staff-sidebar-open' : ''}`}>
        <div className="admin-brand">
          <div className="admin-brand-mark">L</div>
          <div>
            <strong>LISHA</strong>
            <span>AGROVITA AGROVET</span>
          </div>
          <button
            type="button"
            className="staff-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>

        <div className="admin-nav-label">STAFF WORKSPACE</div>
        <nav className="admin-navigation" aria-label="Staff navigation">
          {NAVIGATION.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              className={`admin-nav-item ${activeSection === id ? 'active' : ''}`}
              onClick={() => navigateTo(id)}
            >
              <span className="nav-icon"><Icon size={18} /></span>
              {label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <span className="admin-status-dot" />
          Staff access enabled
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="staff-topbar-left">
            <button
              type="button"
              className="admin-menu-button staff-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>
            <div className="admin-breadcrumb">
              <span>Staff</span>
              <span>/</span>
              <strong>{activeLabel}</strong>
            </div>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">
              {getDisplayName(user).charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{getDisplayName(user)}</strong>
              <span>Staff account</span>
            </div>
            <button
              type="button"
              className="staff-logout-button"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <LogOut size={15} />
              {loggingOut ? 'Signing out...' : 'Sign out'}
            </button>
          </div>
        </header>

        <div className="admin-page-content staff-page-content">
          {logoutError && (
            <p className="staff-inline-error" role="alert">{logoutError}</p>
          )}

          {activeSection === 'overview' && (
            <Overview user={user} onNavigate={navigateTo} />
          )}
          {activeSection === 'pos' && <AdminPosSection />}
          {activeSection === 'orders' && <StaffOrdersSection />}
          {activeSection === 'vet' && <VeterinaryManagementSection />}
        </div>
      </main>
    </div>
  )
}
