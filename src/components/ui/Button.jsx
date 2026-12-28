import { Link } from 'react-router-dom'

// look: main (one in each view), outline, ink, yellow or danger.
// Pass "to" for a page on this site and "href" for anywhere else.
// busy: the seam runs and the button cannot be pressed again. Change the
// words too, for example "Sending", for people who do not see the seam.
export default function Button({
  look = 'main',
  full = false,
  busy = false,
  disabled = false,
  to,
  href,
  children,
  ...rest
}) {
  let className = `ds-button ds-button--${look}`
  if (full) className += ' ds-button--full'
  if (busy) className += ' is-busy'

  if (to) {
    return (
      <Link to={to} className={className} {...rest}>
        {children}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={className} {...rest}>
        {children}
      </a>
    )
  }

  return (
    <button
      type="button"
      className={className}
      disabled={disabled || busy}
      {...rest}
    >
      {children}
    </button>
  )
}
