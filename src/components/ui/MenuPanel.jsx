import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'

// A menu item that opens a panel of links. A mouse opens it by pointing at it.
// A finger or the keyboard opens and closes it by pressing.
//
// item.groups: [{ title, links: [{ to, label }] }]. One group can skip its title.
// item.pages: the pages that belong here, so it is marked while you are on one.
export default function MenuPanel({ item }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const itemRef = useRef(null)
  const buttonRef = useRef(null)
  const panelId = useId()

  const isWide = item.groups.length > 1
  const isCurrent = item.pages.includes(pathname)

  // While the panel is open, watch for Escape and for anything outside it.
  useEffect(() => {
    if (!open) return undefined

    function closeOnEscape(event) {
      if (event.key !== 'Escape') return
      if (itemRef.current.contains(document.activeElement)) buttonRef.current.focus()
      setOpen(false)
    }

    function closeFromOutside(event) {
      if (!itemRef.current.contains(event.target)) setOpen(false)
    }

    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeFromOutside)
    document.addEventListener('focusin', closeFromOutside)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeFromOutside)
      document.removeEventListener('focusin', closeFromOutside)
    }
  }, [open])

  // Pointing has already opened it for a mouse, so a click must not close it.
  function handleClick(event) {
    const isMouse = event.nativeEvent.pointerType === 'mouse'
    setOpen(isMouse || !open)
  }

  return (
    <li
      ref={itemRef}
      className={isWide ? 'ds-menu-item is-wide' : 'ds-menu-item'}
      onPointerEnter={(event) => event.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && setOpen(false)}
    >
      <button
        ref={buttonRef}
        type="button"
        className={isCurrent ? 'ds-menu-link active' : 'ds-menu-link'}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={handleClick}
      >
        {item.label}
        <ChevronDown size={18} aria-hidden="true" />
      </button>

      <div id={panelId} className="ds-menu-drop" hidden={!open}>
        <div className="ds-menu-groups">
          {item.groups.map((group) => (
            <div key={group.title || item.label}>
              {group.title && <p className="ds-menu-title">{group.title}</p>}
              <ul>
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} onClick={() => setOpen(false)}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </li>
  )
}
