import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Menu, Search, ShoppingCart, User, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/useCart'
import './Navbar.css'

export default function Navbar() {
  const {
    user,
    loading,
    sessionError,
    retrySession,
    isAuthenticated,
    logout,
  } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [logoutError, setLogoutError] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const { cartCount } = useCart()
  // Keyed to the page, so navigating closes whatever is open.
  const locationKey = `${location.pathname}${location.search}${location.hash}`
  const [openAt, setOpenAt] = useState(null)
  const open = openAt?.key === locationKey ? openAt.name : null
  const toggle = (name) => setOpenAt(open === name ? null : { key: locationKey, name })
  const close = () => setOpenAt(null)
  const canHover = () => window.matchMedia?.('(hover: hover)').matches
  const openOnHover = (name) => () => canHover() && setOpenAt({ key: locationKey, name })
  const closeOnLeave = () => canHover() && (open === 'services' || open === 'help') && close()

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpenAt(null)
    const onDown = (e) => !e.target.closest('.site-header') && setOpenAt(null)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  async function handleLogout() {
    setLogoutError('')
    setIsLoggingOut(true)

    try {
      await logout()
      setOpenAt(null)
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(
        error.message || 'Could not sign out. Please try again.'
      )
    } finally {
      setIsLoggingOut(false)
    }
  }

  const isCustomer = isAuthenticated && user?.role === 'customer'
  const trigger = (name, label) => (
    <button type="button" className="nx-trigger" aria-expanded={open === name} onPointerEnter={openOnHover(name)} onClick={(e) => (e.detail && canHover() ? openOnHover(name)() : toggle(name))}>
      {label}<ChevronDown size={15} aria-hidden="true" />
    </button>
  )
  const links = (items) => items.map(([to, label]) => (
    <Link key={label} to={to} onClick={close}>{label}</Link>
  ))
  const columns = [
    ['Farmer training', [['/training', 'Upcoming sessions'], ['/training', 'Register']]],
    ['Veterinary', [['/services', 'Farm visits'], ['/services', 'Animal health']]],
    ['Livestock', [['/shop', 'Feeds and supplements'], ['/services', 'Husbandry advice']]],
    ['Crop protection', [['/shop', 'Crop products'], ['/services', 'Crop management']]],
  ]

  return (
    <header className="site-header" onPointerLeave={closeOnLeave}>
      <div className="nx-bar container">
        <button type="button" className="nx-icon" aria-label={open === 'drawer' ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open === 'drawer'} onClick={() => toggle('drawer')}>
          {open === 'drawer' ? <X /> : <Menu />}
        </button>
        <Link to="/" className="brand" onClick={close}>
          <img src="/lisha-logo.png" alt="Lisha Agrovita Agrovet" className="brand-logo" width="440" height="181" />
        </Link>
        <nav className="nx-links" aria-label="Main navigation">
          {links([['/', 'Home'], ['/shop', 'Shop']])}
          {trigger('services', 'Services and training')}
          {trigger('help', 'Help')}
          {links([['/about', 'About']])}
          {isCustomer && links([['/my-bookings', 'My bookings']])}
        </nav>
        <div className="nx-actions">
          <Link to="/shop" className="nx-icon" aria-label="Search products" onClick={close}><Search /></Link>
          <div className="nx-account">
            <button type="button" className="nx-icon" aria-label="Account" aria-expanded={open === 'account'} onClick={() => toggle('account')}><User /></button>
            {open === 'account' && (
              <div className="nx-drop">
                {loading ? (
                  <span role="status">Checking session...</span>
                ) : sessionError ? (
                  <>
                    <span role="status">Account status unavailable</span>
                    <button type="button" onClick={retrySession}>Retry</button>
                  </>
                ) : isAuthenticated && user ? (
                  <>
                    <strong>{user.full_name}</strong>
                    {isCustomer && links([['/my-bookings', 'My bookings']])}
                    {links([['/settings', 'Settings']])}
                    <button type="button" onClick={handleLogout} disabled={isLoggingOut}>{isLoggingOut ? 'Signing out...' : 'Logout'}</button>
                  </>
                ) : (
                  links([['/login', 'Login'], ['/signup', 'Sign Up'], ['/settings', 'Settings']])
                )}
              </div>
            )}
          </div>
          <Link to="/cart" className="nx-icon" aria-label={`Cart, ${cartCount} items`} onClick={close}>
            <ShoppingCart />{cartCount > 0 && <b>{cartCount}</b>}
          </Link>
        </div>
      </div>
      {open === 'services' && (
        <div className="nx-mega"><div className="container nx-grid">
          {columns.map(([title, items]) => <div key={title}><h3>{title}</h3>{links(items)}</div>)}
        </div></div>
      )}
      {open === 'help' && <div className="nx-mega"><div className="container nx-row">{links([['/faq', 'FAQ'], ['/contact', 'Contact us']])}</div></div>}
      {open === 'drawer' && (
        <nav className="nx-drawer" aria-label="All pages">
          {links([['/', 'Home'], ['/shop', 'Shop'], ['/services', 'Services'], ['/training', 'Training'], ['/about', 'About'], ['/faq', 'FAQ'], ['/contact', 'Contact'], ...(isCustomer ? [['/my-bookings', 'My bookings']] : []), ['/settings', 'Settings']])}
        </nav>
      )}
      {logoutError && <p className="auth-message nav-error" role="alert">{logoutError}</p>}
    </header>
  )
}
