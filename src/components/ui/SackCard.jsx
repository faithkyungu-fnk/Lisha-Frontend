import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

// A printed sack: a big link to one part of the shop.
// paint: maize, orange, leaf or tomato.
// art: a drawing from public/brand.
export default function SackCard({
  title,
  paint = 'maize',
  art,
  to,
  linkText,
  children,
}) {
  return (
    <article className={`ds-sack-card ds-sack-card--${paint}`}>
      <div className="ds-tape" />
      <img src={art} alt="" loading="lazy" />
      <div className="ds-sack-words">
        <h3 className="ds-h2">{title}</h3>
        <p>{children}</p>
        <Link to={to}>
          {linkText}
          <ArrowRight size={22} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
