import { Link } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'

export default function CartLink({ count }) {
  return (
    <Link
      to="/cart"
      className="ds-bar-icon"
      aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
    >
      <ShoppingCart size={26} aria-hidden="true" />
      {/* A new key draws the number again, so it pops each time it changes */}
      {count > 0 && (
        <span key={count} className="ds-cart-count">
          {count}
        </span>
      )}
    </Link>
  )
}
