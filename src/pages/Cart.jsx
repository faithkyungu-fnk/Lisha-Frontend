import { Link } from 'react-router-dom'
import { useCart } from '../context/useCart'
import './Cart.css'

function formatPrice(cents, currency = 'KES') {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(cents / 100)
}

export default function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotalCents,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart()

  const itemLabel = cartCount === 1 ? 'item' : 'items'

  return (
    <main className="cart-page">
      <div className="cart-heading">
        <span className="eyebrow">YOUR SHOPPING CART</span>
        <h1>Shopping Cart</h1>
        <p>
          {cartCount} {itemLabel} in your cart
        </p>
      </div>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <h2>Your cart is empty</h2>
          <p>
            Explore our agricultural supplies and find what your farm needs.
          </p>
          <Link to="/shop" className="continue-shopping-button">
            Explore products
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="cart-items" aria-label="Cart items">
            {cartItems.map((item) => (
              <article className="cart-item" key={item.variantId}>
                <div className="cart-item-image">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(event) => {
                      event.currentTarget.onerror = null
                      event.currentTarget.src =
                        '/images/product-placeholder.svg'
                    }}
                  />
                </div>

                <div className="cart-item-information">
                  <span>{item.category}</span>
                  <h3>{item.name}</h3>
                  <p>
                    {formatPrice(item.priceCents, item.currency)}
                    {' / '}
                    {item.packSize} {item.unit}
                  </p>

                  <div className="cart-item-actions">
                    <div
                      className="cart-quantity"
                      role="group"
                      aria-label={`${item.name} quantity`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.variantId, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        −
                      </button>

                      <strong aria-live="polite" aria-atomic="true">
                        {item.quantity}
                      </strong>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.variantId, item.quantity + 1)
                        }
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="remove-cart-item"
                      onClick={() => removeFromCart(item.variantId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <strong className="cart-item-subtotal">
                  {formatPrice(
                    item.priceCents * item.quantity,
                    item.currency
                  )}
                </strong>
              </article>
            ))}

            <button
              type="button"
              className="clear-cart-button"
              onClick={clearCart}
            >
              Clear cart
            </button>
          </section>

          <aside
            className="cart-summary-panel"
            aria-labelledby="cart-summary-title"
          >
            <h2 id="cart-summary-title">Order summary</h2>

            <div className="cart-summary-line">
              <span>Items</span>
              <strong>{cartCount}</strong>
            </div>

            <div className="cart-summary-line">
              <span>Subtotal</span>
              <strong>{formatPrice(cartTotalCents)}</strong>
            </div>

            <div className="cart-summary-line">
              <span>Delivery</span>
              <strong>To be confirmed</strong>
            </div>

            <div className="cart-summary-total">
              <span>Estimated total</span>
              <strong>{formatPrice(cartTotalCents)}</strong>
            </div>

            <p className="cart-delivery-note">
              Delivery charges depend on your location and will be confirmed
              separately. This is an estimated cart total, not a confirmed
              order total.
            </p>

            <button
              type="button"
              className="checkout-button"
              disabled
              title="Checkout will be available when ordering is implemented."
            >
              Checkout coming soon
            </button>

            <Link to="/shop" className="cart-back-link">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </main>
  )
}
