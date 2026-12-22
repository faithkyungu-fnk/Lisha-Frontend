import { useRef, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/useCart'
import { createCheckout } from '../services/checkoutService'
import { initiateCustomerMpesaPayment } from '../services/paymentService'

import './Checkout.css'

const IDEMPOTENCY_STORAGE_KEY = 'lisha-checkout-attempt'
const PAYMENT_IDEMPOTENCY_STORAGE_KEY = 'lisha-payment-attempt'
const PRODUCT_PLACEHOLDER = '/images/product-placeholder.svg'

function formatPrice(amount, currency = 'KES') {
  const numericAmount = Number(amount)

  if (!Number.isFinite(numericAmount)) {
    return 'Amount unavailable'
  }

  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericAmount)
}

function createIdempotencyKey() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID()
  }

  if (window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(24)
    window.crypto.getRandomValues(bytes)

    return Array.from(bytes, (byte) =>
      byte.toString(16).padStart(2, '0')
    ).join('')
  }

  throw new Error(
    'Secure checkout is unavailable in this browser. Please use a supported browser and try again.'
  )
}

function getCheckoutFingerprint(items, phone) {
  return JSON.stringify({
    phone: phone.trim(),
    items: items
      .map(({ variantId, quantity }) => ({
        variantId,
        quantity,
      }))
      .sort((first, second) => first.variantId - second.variantId),
  })
}

function getIdempotencyKey(fingerprint, fallbackRef) {
  try {
    const storedValue = sessionStorage.getItem(
      IDEMPOTENCY_STORAGE_KEY
    )

    if (storedValue) {
      const storedAttempt = JSON.parse(storedValue)

      if (
        storedAttempt.fingerprint === fingerprint &&
        typeof storedAttempt.key === 'string' &&
        storedAttempt.key.length >= 16
      ) {
        fallbackRef.current = storedAttempt
        return storedAttempt.key
      }
    }

    const attempt = {
      fingerprint,
      key: createIdempotencyKey(),
    }

    sessionStorage.setItem(
      IDEMPOTENCY_STORAGE_KEY,
      JSON.stringify(attempt)
    )

    fallbackRef.current = attempt
    return attempt.key
  } catch {
    if (fallbackRef.current?.fingerprint === fingerprint) {
      return fallbackRef.current.key
    }

    const attempt = {
      fingerprint,
      key: createIdempotencyKey(),
    }

    fallbackRef.current = attempt
    return attempt.key
  }
}

function clearCheckoutAttempt(fingerprint) {
  try {
    const storedValue = sessionStorage.getItem(
      IDEMPOTENCY_STORAGE_KEY
    )

    if (!storedValue) {
      return
    }

    const storedAttempt = JSON.parse(storedValue)

    if (storedAttempt.fingerprint === fingerprint) {
      sessionStorage.removeItem(IDEMPOTENCY_STORAGE_KEY)
    }
  } catch {
    // A stale key is harmless: a different cart or phone gets a new key.
  }
}


function getPaymentIdempotencyKey(fingerprint, fallbackRef) {
  try {
    const storedValue = sessionStorage.getItem(
      PAYMENT_IDEMPOTENCY_STORAGE_KEY
    )

    if (storedValue) {
      const storedAttempt = JSON.parse(storedValue)

      if (
        storedAttempt.fingerprint === fingerprint &&
        typeof storedAttempt.key === 'string' &&
        storedAttempt.key.length >= 16
      ) {
        fallbackRef.current = storedAttempt
        return storedAttempt.key
      }
    }

    const attempt = {
      fingerprint,
      key: createIdempotencyKey(),
    }

    sessionStorage.setItem(
      PAYMENT_IDEMPOTENCY_STORAGE_KEY,
      JSON.stringify(attempt)
    )

    fallbackRef.current = attempt
    return attempt.key
  } catch {
    if (fallbackRef.current?.fingerprint === fingerprint) {
      return fallbackRef.current.key
    }

    const attempt = {
      fingerprint,
      key: createIdempotencyKey(),
    }

    fallbackRef.current = attempt
    return attempt.key
  }
}

function clearPaymentAttempt(fingerprint) {
  try {
    const storedValue = sessionStorage.getItem(
      PAYMENT_IDEMPOTENCY_STORAGE_KEY
    )

    if (!storedValue) {
      return
    }

    const storedAttempt = JSON.parse(storedValue)

    if (storedAttempt.fingerprint === fingerprint) {
      sessionStorage.removeItem(PAYMENT_IDEMPOTENCY_STORAGE_KEY)
    }
  } catch {
    // A stale key is harmless: a different cart or phone gets a new key.
  }
}

function getRoleHomePath(role) {
  switch (role) {
    case 'admin':
      return '/admin'
    case 'staff':
      return '/staff'
    case 'customer':
    default:
      return '/shop'
  }
}

function OrderConfirmation({ order }) {
  const paymentStatus = order.payment?.status

  let heading = 'Your order has been received!'
  let message = 'Your order is awaiting payment confirmation.'
  let eyebrow = 'ORDER RECEIVED'

  if (paymentStatus === 'SUCCESS') {
    heading = 'Payment confirmed!'
    message = 'Your payment was successful. Your order will be prepared for collection.'
    eyebrow = 'PAYMENT SUCCESSFUL'
  } else if (paymentStatus === 'PENDING') {
    message = 'An M-Pesa payment request has been initiated. Check your phone and enter your M-Pesa PIN to complete payment.'
    eyebrow = 'PAYMENT PENDING'
  } else if (paymentStatus === 'PROCESSING') {
    message = 'Your payment request is being processed. Please check your phone and wait for confirmation.'
    eyebrow = 'PAYMENT PROCESSING'
  } else if (paymentStatus === 'FAILED') {
    heading = 'Payment was not completed'
    message = 'Your order was received, but the payment was not successful. Please contact support for assistance.'
    eyebrow = 'PAYMENT FAILED'
  }

  return (
    <main className="checkout-page">
      <section
        className="checkout-confirmation"
        aria-labelledby="checkout-confirmation-title"
      >
        <div className="checkout-confirmation-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="m5 12.5 4.5 4.5L19 7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <span className="checkout-eyebrow">{eyebrow}</span>

        <h1 id="checkout-confirmation-title">
          {heading}
        </h1>

        <p>{message}</p>

        <div className="checkout-confirmation-details">
          <div>
            <span>Order number</span>
            <strong>{order.order_number}</strong>
          </div>

          <div>
            <span>Payment status</span>
            <strong>{paymentStatus || 'Unknown'}</strong>
          </div>

          <div>
            <span>Collection</span>
            <strong>Pick up at our shop</strong>
          </div>

          <div>
            <span>Order total</span>
            <strong>
              {formatPrice(order.subtotal, order.currency)}
            </strong>
          </div>
        </div>

        <div className="checkout-confirmation-actions">
          <Link to="/shop" className="checkout-primary-link">
            Continue shopping
          </Link>
        </div>
      </section>
    </main>
  )
}

function OrderSummary({ cartItems, cartTotalCents }) {
  const itemCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  )

  return (
    <aside className="checkout-summary">
      <div className="checkout-summary-heading">
        <div>
          <span className="checkout-summary-kicker">YOUR ORDER</span>
          <h2>Order summary</h2>
        </div>

        <span className="checkout-item-count">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="checkout-summary-items">
        {cartItems.map((item) => (
          <article
            className="checkout-summary-item"
            key={item.variantId}
          >
            <div className="checkout-product-image">
              <img
                src={item.image || PRODUCT_PLACEHOLDER}
                alt={item.name}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.onerror = null
                  event.currentTarget.src = PRODUCT_PLACEHOLDER
                }}
              />
            </div>

            <div className="checkout-product-information">
              <strong className="checkout-product-name">
                {item.name}
              </strong>

              {item.packSize && (
                <span className="checkout-product-pack">
                  {item.packSize} {item.unit}
                </span>
              )}

              <span className="checkout-product-quantity">
                Qty: {item.quantity}
              </span>
            </div>

            <strong className="checkout-product-total">
              {formatPrice(
                (item.priceCents * item.quantity) / 100,
                item.currency
              )}
            </strong>
          </article>
        ))}
      </div>

      <div className="checkout-summary-breakdown">
        <div className="checkout-subtotal-row">
          <span>Subtotal</span>
          <strong>{formatPrice(cartTotalCents / 100)}</strong>
        </div>

        <div className="checkout-grand-total">
          <div>
            <span>Total</span>
            <small>{itemCount} items</small>
          </div>

          <strong>{formatPrice(cartTotalCents / 100)}</strong>
        </div>
      </div>
    </aside>
  )
}

export default function Checkout() {
  const {
    user,
    loading,
    sessionError,
    retrySession,
  } = useAuth()

  const {
    cartItems,
    cartTotalCents,
    clearCart,
  } = useCart()

  const location = useLocation()
  const fallbackAttemptRef = useRef(null)
  const fallbackPaymentAttemptRef = useRef(null)

  const [phoneOverride, setPhoneOverride] = useState(null)
  const phone =
    phoneOverride ??
    (typeof user?.phone === 'string' ? user.phone : '')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [order, setOrder] = useState(null)

  if (loading) {
    return (
      <main className="checkout-page">
        <p role="status">Restoring your session...</p>
      </main>
    )
  }

  if (sessionError) {
    return (
      <main className="checkout-page">
        <section
          className="checkout-form-panel"
          aria-labelledby="checkout-session-error-title"
        >
          <h1 id="checkout-session-error-title">
            Unable to verify your session
          </h1>

          <p className="checkout-error" role="alert">
            {sessionError}
          </p>

          <button
            type="button"
            className="checkout-submit"
            onClick={retrySession}
          >
            Retry
          </button>
        </section>
      </main>
    )
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  if (user.role !== 'customer') {
    return <Navigate to={getRoleHomePath(user.role)} replace />
  }

  if (order) {
    return <OrderConfirmation order={order} />
  }

  if (cartItems.length === 0) {
    return <Navigate to="/cart" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const normalizedPhone = phone.trim()

    if (!normalizedPhone) {
      setError('Please enter your phone number.')
      return
    }

    const items = cartItems.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
    }))

    const fingerprint = getCheckoutFingerprint(
      items,
      normalizedPhone
    )

    setSubmitting(true)
    setError('')

    try {
      const checkoutKey = getIdempotencyKey(
        fingerprint,
        fallbackAttemptRef
      )

      const createdOrder = await createCheckout(
        {
          items,
          phone: normalizedPhone,
        },
        checkoutKey
      )

      const paymentKey = getPaymentIdempotencyKey(
        fingerprint,
        fallbackPaymentAttemptRef
      )

      const payment = await initiateCustomerMpesaPayment(
        createdOrder.id,
        normalizedPhone,
        paymentKey
      )

      clearCart()
      clearCheckoutAttempt(fingerprint)
      clearPaymentAttempt(fingerprint)

      fallbackAttemptRef.current = null
      fallbackPaymentAttemptRef.current = null

      setOrder({
        ...createdOrder,
        payment,
      })
    } catch (checkoutError) {
      setError(
        checkoutError instanceof Error
          ? checkoutError.message
          : 'We could not complete your checkout. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="checkout-page">
      <section
        className="checkout-container"
        aria-labelledby="checkout-title"
      >
        <header className="checkout-heading">
          <span className="checkout-eyebrow">CHECKOUT</span>

          <h1 id="checkout-title">Complete your order</h1>

          <p>
            You're almost there! Confirm your details below.
          </p>
        </header>

        <div className="checkout-layout">
          <form
            className="checkout-form"
            onSubmit={handleSubmit}
          >
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>

                <div>
                  <h2>Your contact details</h2>
                  <p>Where can we reach you?</p>
                </div>
              </div>

              <label htmlFor="checkout-phone">
                Phone number
              </label>

              <input
                id="checkout-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) =>
                  setPhoneOverride(event.target.value)
                }
                placeholder="e.g. +254712345678"
                required
              />
            </section>

            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M3 21h18M5 21V7l8-4v18m6 0V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01M16 13v.01M16 16v.01M16 19v.01"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>

                <div>
                  <h2>Collection method</h2>
                  <p>Your order will be available for collection at our shop.</p>
                </div>
              </div>

              <div className="checkout-pickup-card">
                <span className="checkout-pickup-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M3 10h18l-1.5-6h-15L3 10Zm2 0v10h14V10M9 20v-6h6v6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>

                <span className="checkout-pickup-copy">
                  <strong>Pick up at our shop</strong>
                  <small>We'll have your order ready for collection.</small>
                </span>

                <span className="checkout-pickup-check" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="m5 12 4 4L19 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
            </section>

            {error && (
              <p className="checkout-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="checkout-submit"
              disabled={submitting || !phone.trim()}
            >
              {submitting ? (
                <>
                  <span className="checkout-spinner" aria-hidden="true" />
                  Placing your order...
                </>
              ) : (
                <>
                  Place order
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M5 12h14m-6-6 6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </>
              )}
            </button>

            <Link to="/cart" className="checkout-back-link">
              <span aria-hidden="true">←</span> Return to cart
            </Link>
          </form>

          <OrderSummary
            cartItems={cartItems}
            cartTotalCents={cartTotalCents}
          />
        </div>
      </section>
    </main>
  )
}
