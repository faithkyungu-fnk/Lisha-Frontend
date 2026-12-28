import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Search, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/useCart'
import CartLink from './ui/CartLink'
import Logo from './ui/Logo'
import SiteMenu from './ui/SiteMenu'
import '../styles/fonts.css'
import '../styles/tokens.css'
import '../styles/type.css'
import '../styles/button.css'
import '../styles/menu.css'
import './Navbar.css'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  {
    label: 'Services and training',
    pages: ['/services', '/training'],
    groups: [
      {
        title: 'Farmer training',
        links: [
          { to: '/training#sessions', label: 'Upcoming sessions' },
          { to: '/training#join', label: 'Register' },
        ],
      },
      {
        title: 'Veterinary',
        links: [
          { to: '/services#visits', label: 'Farm visits' },
          { to: '/services', label: 'Animal health' },
        ],
      },
      {
        title: 'Livestock',
        links: [
          { to: '/shop', label: 'Feeds and supplements' },
          { to: '/services#livestock', label: 'Husbandry advice' },
        ],
      },
      {
        title: 'Crop protection',
        links: [
          { to: '/shop?animal=crops', label: 'Crop products' },
          { to: '/services#crops', label: 'Crop management' },
        ],
      },
    ],
  },
  {
    label: 'Help',
    pages: ['/faq', '/contact'],
    groups: [
      {
        links: [
          { to: '/faq', label: 'FAQ' },
          { to: '/contact', label: 'Contact us' },
        ],
      },
    ],
  },
  { to: '/about', label: 'About' },
]

export default function Navbar() {
  const { user, loading, sessionError, retrySession, isAuthenticated, logout } = useAuth()
  const { cartCount } = useCart()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [logoutError, setLogoutError] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    setLogoutError('')
    setIsLoggingOut(true)

    try {
      await logout()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(
        error.message || 'Could not sign out. Please try again.'
      )
    } finally {
      setIsLoggingOut(false)
    }
  }

  const signedIn = isAuthenticated && user
  const bookings = signedIn && user.role === 'customer' ? [{ to: '/my-bookings', label: 'My bookings' }] : []
  const accountLinks = signedIn
    ? [...bookings, { to: '/settings', label: 'Settings' }]
    : [{ to: '/login', label: 'Login' }, { to: '/signup', label: 'Sign Up' }, { to: '/settings', label: 'Settings' }]
  const links = [...LINKS, ...bookings]
  const phoneLinks = [
    ...[['/', 'Home'], ['/shop', 'Shop'], ['/services', 'Services'], ['/training', 'Training'], ['/about', 'About'], ['/faq', 'FAQ'], ['/contact', 'Contact']].map(([to, label]) => ({ to, label })),
    ...bookings,
  ]

  return (
    <header className="site-header">
      <div className="ds-bar">
        <Link to="/"><Logo on="green" height={40} /></Link>
        <div className="ds-bar-end">
          <Link to="/shop" className="ds-bar-icon" aria-label="Search the shop">
            <Search size={24} aria-hidden="true" />
          </Link>
          {/* A new key closes the list after moving to another page */}
          <details key={pathname} className="account">
            <summary className="ds-bar-icon" aria-label="Account">
              <User size={24} aria-hidden="true" />
            </summary>
            <div className="account-list">
              {loading ? (
                <span role="status">Checking session...</span>
              ) : sessionError ? (
                <>
                  <span role="status">Account status unavailable</span>
                  <button type="button" onClick={retrySession}>Retry</button>
                </>
              ) : (
                <>
                  {signedIn && <strong>{user.full_name}</strong>}
                  {accountLinks.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}
                  {signedIn && (
                    <button type="button" onClick={handleLogout} disabled={isLoggingOut}>
                      {isLoggingOut ? 'Signing out...' : 'Logout'}
                    </button>
                  )}
                </>
              )}
            </div>
          </details>
          <CartLink count={cartCount} />
        </div>
        <SiteMenu links={links} phoneLinks={phoneLinks} />
      </div>
      {logoutError && (
        <p className="auth-message nav-error" role="alert">{logoutError}</p>
      )}
    </header>
  )
}
