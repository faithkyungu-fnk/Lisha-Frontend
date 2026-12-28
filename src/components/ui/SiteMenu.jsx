import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import Logo from './Logo'
import MenuPanel from './MenuPanel'

// A row of links on a wide screen, and a full page of them on a phone.
// links: [{ to, label }]. An item with groups opens a panel: see MenuPanel.
// phoneLinks: every page in one plain list, for the phone. No groups.
// top and children: what goes above and under the links on a phone.
export default function SiteMenu({ links, phoneLinks = links, top, children }) {
  const panelRef = useRef(null)
  const location = useLocation()

  // Closes after any move to a page, also one made by a search box in the menu.
  useEffect(() => {
    if (panelRef.current.open) panelRef.current.close()
  }, [location])

  // A phone turned on its side, or a window made wider, has the full bar again.
  useEffect(() => {
    const wide = window.matchMedia?.('(min-width: 62rem)')
    const closeWhenWide = () => wide.matches && panelRef.current.close()

    wide?.addEventListener('change', closeWhenWide)
    return () => wide?.removeEventListener('change', closeWhenWide)
  }, [])

  return (
    <div className="ds-menu">
      <nav className="ds-menu-row" aria-label="Main menu">
        <ul>
          {links.map((item) =>
            item.groups ? (
              <MenuPanel key={item.label} item={item} />
            ) : (
              <li key={item.to}>
                <PageLink page={item} />
              </li>
            )
          )}
        </ul>
      </nav>

      <button
        type="button"
        className="ds-pill"
        aria-haspopup="dialog"
        onClick={() => panelRef.current.showModal()}
      >
        Menu
      </button>

      <dialog ref={panelRef} className="ds-menu-panel" aria-label="Menu">
        <div className="ds-menu-top">
          <Logo on="green" height={40} />
          <button
            type="button"
            className="ds-pill"
            onClick={() => panelRef.current.close()}
          >
            Close
          </button>
        </div>
        {top}
        <nav aria-label="Main menu">
          <ul>
            {phoneLinks.map((page) => (
              <li key={page.to}>
                <PageLink page={page} />
              </li>
            ))}
          </ul>
        </nav>
        <div className="ds-menu-extra">{children}</div>
      </dialog>
    </div>
  )
}

// NavLink adds the class "active" to the page you are on.
// "end" stops Home, which is "/", from matching every page.
function PageLink({ page }) {
  return (
    <NavLink to={page.to} end={page.to === '/'} className="ds-menu-link">
      {page.label}
    </NavLink>
  )
}
