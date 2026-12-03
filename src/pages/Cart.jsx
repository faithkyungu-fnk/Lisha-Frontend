
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './Cart.css'

export default function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart()

  return (
    <main className="cart-page">
      <div className="cart-heading">
        <span className="eyebrow">YOUR SHOPPING CART</span>
        <h1>Shopping Cart</h1>
        <p>{cartCount} items in your cart</p>
      </div>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <h2>Your cart is empty</h2>
          <p>Explore our agricultural supplies and find what your farm needs.</p>
          <Link to="/shop" className="continue-shopping-button">
            Explore products
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="cart-items">
            {cartItems.map((item) => (
              <article className="cart-item" key={item.id}>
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
                    {item.price > 0
                      ? `KSh ${item.price.toLocaleString('en-KE')}`
                      : 'Call for price'}
                    {' / '}
                    {item.unit}
                  </p>

                  <div className="cart-item-actions">
                    <div className="cart-quantity">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        −
                      </button>

                      <strong>{item.quantity}</strong>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="remove-cart-item"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <strong className="cart-item-subtotal">
                  {item.price > 0
                    ? `KSh ${(item.price * item.quantity).toLocaleString('en-KE')}`
                    : 'Price on request'}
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

          <aside className="cart-summary-panel">
            <h2>Order summary</h2>

            <div className="cart-summary-line">
              <span>Items</span>
              <strong>{cartCount}</strong>
            </div>

            <div className="cart-summary-line">
              <span>Subtotal</span>
              <strong>KSh {cartTotal.toLocaleString('en-KE')}</strong>
            </div>

            <div className="cart-summary-line">
              <span>Delivery</span>
              <strong>To be confirmed</strong>
            </div>

            <div className="cart-summary-total">
              <span>Total</span>
              <strong>KSh {cartTotal.toLocaleString('en-KE')}</strong>
            </div>

            <p className="cart-delivery-note">
              Delivery charges depend on your location and will be confirmed
              separately.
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
