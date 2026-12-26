import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  LoaderCircle,
  Minus,
  Package,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import {
  createPosOrder,
  getPosCatalogue,
  getPosPaymentStatus,
  recordPosPayment,
  recordStaffPosCashPayment,
} from '../../services/posService'
import './AdminPosSection.css'

const CURRENCY = 'KES'
const PENDING_CHECKOUT_KEY = 'lisha-pos-pending-checkout'

function formatMoney(value) {
  const amount = Number(value || 0)

  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: CURRENCY,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)
}

function getErrorMessage(error) {
  return error?.message || 'Something went wrong. Please try again.'
}

function getCashierName(user) {
  return (
    user?.full_name ||
    user?.name ||
    user?.email ||
    user?.phone ||
    'Signed-in cashier'
  )
}

function getOrderFromResponse(response) {
  return response?.order ?? response
}

function getPaymentFromResponse(response) {
  return response?.payment ?? response
}

function getAvailableUnits(variant) {
  const available = Number(variant?.available_quantity ?? 0)

  if (!Number.isFinite(available) || available <= 0) return 0

  // POS quantities are whole units. Never round fractional stock upwards.
  return Math.floor(available)
}

function createIdempotencyKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }

  throw new Error(
    'This browser cannot generate secure checkout identifiers. Update your browser and try again.'
  )
}

function readPendingCheckout() {
  try {
    const raw = sessionStorage.getItem(PENDING_CHECKOUT_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function savePendingCheckout(attempt) {
  sessionStorage.setItem(
    PENDING_CHECKOUT_KEY,
    JSON.stringify(attempt)
  )
}

function clearPendingCheckout() {
  sessionStorage.removeItem(PENDING_CHECKOUT_KEY)
}

function getVariantLabel(variant) {
  return [variant?.pack_size, variant?.unit]
    .filter(Boolean)
    .join(' ')
}

export default function AdminPosSection() {
  const { user } = useAuth()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState(null)
  const [catalogueLoading, setCatalogueLoading] = useState(true)
  const [catalogueError, setCatalogueError] = useState('')
  const [cart, setCart] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('CASH')
  const [amountReceived, setAmountReceived] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [pendingAttempt, setPendingAttempt] = useState(readPendingCheckout)
  const [pendingMpesa, setPendingMpesa] = useState(null)
  const [receipt, setReceipt] = useState(null)
  const [notice, setNotice] = useState('')

  const requestSequence = useRef(0)

  const loadCatalogue = useCallback(async () => {
    const requestId = ++requestSequence.current

    setCatalogueLoading(true)
    setCatalogueError('')

    try {
      const result = await getPosCatalogue({
        search: search.trim(),
        category: activeCategory,
        page,
        perPage: 12,
      })

      if (requestId !== requestSequence.current) return

      setProducts(result.products)
      setCategories(result.categories)
      setPagination(result.pagination)
    } catch (error) {
      if (requestId !== requestSequence.current) return
      setCatalogueError(getErrorMessage(error))
    } finally {
      if (requestId === requestSequence.current) {
        setCatalogueLoading(false)
      }
    }
  }, [search, activeCategory, page])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      loadCatalogue()
    }, search.trim() ? 300 : 0)

    return () => window.clearTimeout(timeout)
  }, [loadCatalogue, search])

  const subtotal = useMemo(
    () => cart.reduce(
      (total, item) => total + item.quantity * item.unitPrice,
      0
    ),
    [cart]
  )

  const received = Number(amountReceived)
  const change = Number.isFinite(received)
    ? Math.max(0, received - subtotal)
    : 0

  const canCompleteCashSale =
    cart.length > 0 &&
    paymentMethod === 'CASH' &&
    amountReceived.trim() !== '' &&
    Number.isFinite(received) &&
    received >= subtotal &&
    !checkoutLoading &&
    !pendingAttempt

  const normalizedPhoneDigits = phoneNumber.replace(/\D/g, '')

  const canCompleteMpesaSale =
    cart.length > 0 &&
    paymentMethod === 'MPESA' &&
    normalizedPhoneDigits.length >= 9 &&
    !checkoutLoading &&
    !pendingAttempt

  const canCompleteSale = canCompleteCashSale || canCompleteMpesaSale

  useEffect(() => {
    const orderId = pendingMpesa?.orderId
    const paymentId = pendingMpesa?.payment?.id
    const status = pendingMpesa?.payment?.status

    if (!orderId || !paymentId || (status !== 'PENDING' && status !== 'PROCESSING')) {
      return undefined
    }

    let cancelled = false
    let polls = 0

    const intervalId = window.setInterval(async () => {
      if (cancelled) return
      polls += 1
      if (polls > 30) {
        window.clearInterval(intervalId)
        return
      }

      try {
        const latest = await getPosPaymentStatus(orderId, paymentId)
        if (cancelled) return

        if (latest?.status === 'SUCCESS') {
          window.clearInterval(intervalId)
          const attempt = pendingAttempt
          setPendingMpesa(null)
          setReceipt({
            order: {
              orderNumber: latest.order_number || `POS-${orderId}`,
              id: orderId,
              items: attempt?.cartSnapshot || cart,
              subtotal: attempt?.subtotal ?? subtotal,
              createdAt: attempt?.createdAt || new Date().toISOString(),
            },
            payment: latest,
            cashierName: attempt?.cashierName || getCashierName(user),
            amountReceived: Number(latest.amount ?? attempt?.subtotal ?? subtotal),
            change: 0,
          })
          clearPendingCheckout()
          setPendingAttempt(null)
          setCart([])
          setAmountReceived('')
          setPhoneNumber('')
          setNotice('M-Pesa payment confirmed and sale completed.')
          loadCatalogue()
        } else if (
          latest?.status === 'FAILED' ||
          latest?.status === 'CANCELLED' ||
          latest?.status === 'EXPIRED'
        ) {
          window.clearInterval(intervalId)
          setPendingMpesa(null)
          setCheckoutError(
            `M-Pesa payment ${latest.status.toLowerCase()}. Enter a phone number and retry or discard.`
          )
          if (pendingAttempt) {
            const refreshed = { ...pendingAttempt, paymentKey: createIdempotencyKey() }
            savePendingCheckout(refreshed)
            setPendingAttempt(refreshed)
          }
        } else if (latest) {
          setPendingMpesa(current => (current ? { ...current, payment: latest } : current))
        }
      } catch {
        // Keep polling on transient network errors.
      }
    }, 3000)

    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [pendingMpesa, pendingAttempt, cart, subtotal, user, loadCatalogue])

  function addToCart(product, variant) {
    const available = getAvailableUnits(variant)

    if (available < 1) {
      setNotice('This variant has no whole units available for POS sale.')
      return
    }

    setNotice('')
    setCart(current => {
      const existing = current.find(
        item => item.variantId === variant.id
      )

      if (existing) {
        if (existing.quantity >= available) return current

        return current.map(item =>
          item.variantId === variant.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [
        ...current,
        {
          variantId: variant.id,
          productId: product.id,
          productName: product.name,
          sku: variant.sku,
          packSize: getVariantLabel(variant),
          unit: variant.unit || '',
          unitPrice: Number(variant.selling_price),
          availableQuantity: available,
          quantity: 1,
        },
      ]
    })
  }

  function updateCartQuantity(variantId, nextQuantity) {
    setCart(current => current.map(item => {
      if (item.variantId !== variantId) return item

      const quantity = Math.max(
        1,
        Math.min(item.availableQuantity, Math.floor(Number(nextQuantity) || 1))
      )

      return { ...item, quantity }
    }))
  }

  function removeCartItem(variantId) {
    setCart(current => current.filter(
      item => item.variantId !== variantId
    ))
  }

  function startCheckoutAttempt() {
    if (!cart.length) return null

    if (paymentMethod === 'CASH') {
      if (!Number.isFinite(received) || received < subtotal) {
        setCheckoutError('The amount received must be equal to or greater than the sale total.')
        return null
      }
    } else if (paymentMethod === 'MPESA') {
      if (!phoneNumber.trim()) {
        setCheckoutError('Please enter the customer M-Pesa phone number.')
        return null
      }
    } else {
      return null
    }

    const attempt = {
      orderKey: createIdempotencyKey(),
      paymentKey: createIdempotencyKey(),
      orderId: null,
      items: cart.map(item => ({
        variant_id: item.variantId,
        quantity: item.quantity,
      })),
      payment:
        paymentMethod === 'CASH'
          ? {
              method: 'CASH',
              amount_received: received.toFixed(2),
            }
          : {
              method: 'MPESA',
              phone_number: phoneNumber.trim(),
            },
      cartSnapshot: cart,
      subtotal,
      cashierName: getCashierName(user),
      createdAt: new Date().toISOString(),
    }

    // Persist before making either network request.
    savePendingCheckout(attempt)
    setPendingAttempt(attempt)

    return attempt
  }

  async function completeSale() {
    setCheckoutError('')

    let attempt = pendingAttempt

    try {
      if (!attempt) {
        attempt = startCheckoutAttempt()
      }

      if (!attempt) return

      setCheckoutLoading(true)

      let orderId = attempt.orderId

      if (!orderId) {
        const orderResponse = await createPosOrder(
          attempt.items,
          attempt.orderKey
        )

        const order = getOrderFromResponse(orderResponse)
        orderId = order?.id

        if (!orderId) {
          throw new Error(
            'The server did not return an order ID. The checkout has been retained for safe retry.'
          )
        }

        attempt = { ...attempt, orderId }
        savePendingCheckout(attempt)
        setPendingAttempt(attempt)
      }

      let payment
      try {
        const useStaffCashEndpoint =
          user?.role === 'staff' && attempt.payment?.method === 'CASH'
        const paymentResponse = await (
          useStaffCashEndpoint ? recordStaffPosCashPayment : recordPosPayment
        )(orderId, attempt.payment, attempt.paymentKey)
        payment = getPaymentFromResponse(paymentResponse)
      } catch (paymentError) {
        if (paymentError?.status === 409 && paymentError?.data?.id) {
          payment = paymentError.data
        } else {
          throw paymentError
        }
      }

      if (
        attempt.payment?.method === 'MPESA' &&
        (payment?.status === 'PENDING' || payment?.status === 'PROCESSING')
      ) {
        setPendingMpesa({ orderId, payment })
        setNotice('M-Pesa STK Push sent. Ask the customer to enter their PIN on their phone.')
        return
      }

      if (payment?.status !== 'SUCCESS') {
        throw new Error(
          `Payment was not confirmed. Current payment status: ${payment?.status || 'UNKNOWN'}. The checkout has been retained for recovery.`
        )
      }

      setReceipt({
        order: {
          orderNumber: payment?.order_number || `POS-${orderId}`,
          id: orderId,
          items: attempt.cartSnapshot,
          subtotal: attempt.subtotal,
          createdAt: attempt.createdAt,
        },
        payment,
        cashierName: attempt.cashierName,
        amountReceived:
          attempt.payment?.method === 'CASH'
            ? Number(attempt.payment.amount_received)
            : Number(payment.amount ?? attempt.subtotal),
        change:
          attempt.payment?.method === 'CASH'
            ? Number(payment.change_given ?? (
                Number(attempt.payment.amount_received) - attempt.subtotal
              ))
            : 0,
      })

      clearPendingCheckout()
      setPendingAttempt(null)
      setPendingMpesa(null)
      setCart([])
      setAmountReceived('')
      setPhoneNumber('')
      setNotice(
        attempt.payment?.method === 'MPESA'
          ? 'M-Pesa payment confirmed and sale completed.'
          : 'Cash payment recorded and sale completed.'
      )
      loadCatalogue()
    } catch (error) {
      // Keep the same keys and payload. A retry replays the same order/payment.
      if (attempt) {
        savePendingCheckout(attempt)
        setPendingAttempt(attempt)
      }

      setCheckoutError(getErrorMessage(error))
    } finally {
      setCheckoutLoading(false)
    }
  }

  function discardPendingAttempt() {
    if (!window.confirm(
      'Discard this unfinished checkout attempt? Only do this after confirming its status with the order records.'
    )) {
      return
    }

    clearPendingCheckout()
    setPendingAttempt(null)
    setPendingMpesa(null)
    setCheckoutError('')
  }

  function beginNewSale() {
    setReceipt(null)
    setNotice('')
    setCheckoutError('')
    setCart([])
    setAmountReceived('')
    setPaymentMethod('CASH')
    loadCatalogue()
  }

  const pageNumber = Number(pagination?.page ?? page)
  const totalPages = Number(
    pagination?.pages ??
    pagination?.total_pages ??
    pagination?.page_count ??
    1
  )

  if (receipt) {
    return (
      <div className="admin-pos">
        <div className="admin-pos-receipt-toolbar">
          <div>
            <span className="admin-pos-eyebrow">SALE COMPLETED</span>
            <h2>Payment successful</h2>
            <p>The cash payment was recorded and the order was fulfilled.</p>
          </div>
          <div className="admin-pos-toolbar-actions">
            <button
              type="button"
              className="admin-secondary-button"
              onClick={() => window.print()}
            >
              <Printer size={16} />
              Print receipt
            </button>
            <button
              type="button"
              className="admin-primary-button"
              onClick={beginNewSale}
            >
              <Plus size={16} />
              New sale
            </button>
          </div>
        </div>

        <section className="admin-pos-receipt">
          <div className="admin-pos-receipt-brand">
            <div className="admin-pos-receipt-mark">LA</div>
            <h2>Lisha Agrovita Agrovet</h2>
            <p>Nourish. Grow. Thrive.</p>
            <small>P8P9+48R, Kisukioni Road, Tala, Machakos County, Kenya</small>
          </div>

          <div className="admin-pos-receipt-status">
            <CheckCircle2 size={18} />
            PAID
          </div>

          <div className="admin-pos-receipt-meta">
            <div>
              <span>Receipt / Order</span>
              <strong>{receipt.order.orderNumber}</strong>
            </div>
            <div>
              <span>Date</span>
              <strong>
                {new Date(receipt.order.createdAt).toLocaleString('en-KE')}
              </strong>
            </div>
            <div>
              <span>Cashier</span>
              <strong>{receipt.cashierName}</strong>
            </div>
            <div>
              <span>Payment method</span>
              <strong>{receipt.payment?.method === 'MPESA' ? 'M-Pesa' : 'Cash'}</strong>
            </div>
            {receipt.payment?.mpesa_receipt_number && (
              <div>
                <span>M-Pesa receipt</span>
                <strong>{receipt.payment.mpesa_receipt_number}</strong>
              </div>
            )}
          </div>

          <div className="admin-pos-receipt-items">
            <div className="admin-pos-receipt-row admin-pos-receipt-header">
              <span>Item</span>
              <span>Qty</span>
              <span>Total</span>
            </div>

            {receipt.order.items.map(item => (
              <div
                className="admin-pos-receipt-row"
                key={item.variantId}
              >
                <span>
                  <strong>{item.productName}</strong>
                  <small>{item.sku} {item.packSize}</small>
                  <small>{formatMoney(item.unitPrice)} each</small>
                </span>
                <span>{item.quantity}</span>
                <strong>
                  {formatMoney(item.quantity * item.unitPrice)}
                </strong>
              </div>
            ))}
          </div>

          <div className="admin-pos-receipt-totals">
            <div>
              <span>Subtotal</span>
              <strong>{formatMoney(receipt.order.subtotal)}</strong>
            </div>
            <div className="admin-pos-receipt-grand-total">
              <span>Total paid</span>
              <strong>{formatMoney(receipt.order.subtotal)}</strong>
            </div>
            <div>
              <span>Amount received</span>
              <strong>{formatMoney(receipt.amountReceived)}</strong>
            </div>
            <div>
              <span>Change</span>
              <strong>{formatMoney(receipt.change)}</strong>
            </div>
          </div>

          <p className="admin-pos-receipt-footer">
            Thank you for shopping with Lisha Agrovita Agrovet.
          </p>
        </section>
      </div>
    )
  }

  return (
    <div className="admin-pos">
      <div className="admin-pos-heading">
        <div>
          <span className="admin-pos-eyebrow">IN-PERSON SALES</span>
          <h2>Point of Sale</h2>
          <p>Build a walk-in sale, collect cash or M-Pesa and issue a receipt.</p>
        </div>
        <div className="admin-pos-cashier">
          <span>Signed in as</span>
          <strong>{getCashierName(user)}</strong>
        </div>
      </div>

      {pendingAttempt && (
        <div className="admin-pos-alert admin-pos-alert-warning">
          <AlertCircle size={19} />
          <div>
            <strong>Unfinished checkout needs attention</strong>
            <p>
              {pendingAttempt.orderId
                ? `Order #${pendingAttempt.orderId} was created. Retry payment recording with the original checkout details.`
                : 'An order request may have reached the server. Retry using the saved checkout details to safely recover it.'}
            </p>
            <div className="admin-pos-alert-actions">
              <button
                type="button"
                className="admin-primary-button"
                disabled={checkoutLoading}
                onClick={completeSale}
              >
                {checkoutLoading
                  ? <LoaderCircle size={15} className="admin-pos-spin" />
                  : <RefreshCw size={15} />}
                Retry checkout
              </button>
              <button
                type="button"
                className="admin-secondary-button"
                disabled={checkoutLoading}
                onClick={discardPendingAttempt}
              >
                Discard attempt
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div className="admin-pos-alert admin-pos-alert-success">
          <CheckCircle2 size={17} />
          {notice}
          <button
            type="button"
            aria-label="Dismiss notice"
            onClick={() => setNotice('')}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {checkoutError && (
        <div className="admin-pos-alert admin-pos-alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{checkoutError}</span>
        </div>
      )}

      <div className="admin-pos-layout">
        <section className="admin-pos-catalogue">
          <div className="admin-pos-section-heading">
            <div>
              <h3>Find products</h3>
              <p>Choose a product variant to add it to the sale.</p>
            </div>
            <span className="admin-pos-count">
              {products.length} shown
            </span>
          </div>

          <label className="admin-pos-search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={event => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search product, brand or SKU..."
              aria-label="Search products"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                <X size={15} />
              </button>
            )}
          </label>

          <div className="admin-pos-categories">
            <button
              type="button"
              className={!activeCategory ? 'active' : ''}
              onClick={() => {
                setActiveCategory('')
                setPage(1)
              }}
            >
              All products
            </button>
            {categories.map(category => (
              <button
                type="button"
                key={category.id}
                className={
                  activeCategory === category.slug ? 'active' : ''
                }
                onClick={() => {
                  setActiveCategory(category.slug)
                  setPage(1)
                }}
              >
                {category.name}
              </button>
            ))}
          </div>

          {catalogueError && (
            <div className="admin-pos-inline-error">
              <AlertCircle size={17} />
              <span>{catalogueError}</span>
              <button
                type="button"
                onClick={loadCatalogue}
              >
                Retry
              </button>
            </div>
          )}

          {catalogueLoading ? (
            <div className="admin-pos-loading">
              <LoaderCircle size={24} className="admin-pos-spin" />
              <span>Loading catalogue...</span>
            </div>
          ) : products.length === 0 ? (
            <div className="admin-pos-empty">
              <Package size={28} />
              <strong>No products found</strong>
              <p>Try another search or select a different category.</p>
            </div>
          ) : (
            <div className="admin-pos-products">
              {products.map(product => (
                <article
                  className="admin-pos-product"
                  key={product.id}
                >
                  <img
                    className="admin-pos-product-image"
                    src={product.image_url || '/images/product-placeholder.svg'}
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/product-placeholder.svg' }}
                    alt=""
                    loading="lazy"
                  />
                  <div className="admin-pos-product-top">
                    <div>
                      <span className="admin-pos-product-category">
                        {product.category?.name || product.category_name || 'Product'}
                      </span>
                      <h4>{product.name}</h4>
                      {product.brand && (
                        <p>{product.brand}</p>
                      )}
                    </div>
                    <Package size={19} />
                  </div>

                  <div className="admin-pos-variants">
                    {(product.variants || []).map(variant => {
                      const available = getAvailableUnits(variant)
                      const alreadyInCart = cart.find(
                        item => item.variantId === variant.id
                      )
                      const addedQuantity = alreadyInCart?.quantity || 0
                      const canAdd = available > addedQuantity

                      return (
                        <div
                          className="admin-pos-variant"
                          key={variant.id}
                        >
                          <div>
                            <strong>
                              {getVariantLabel(variant) || variant.sku}
                            </strong>
                            <small>{variant.sku}</small>
                            <small>
                              {available} available
                            </small>
                          </div>
                          <div className="admin-pos-variant-action">
                            <strong>
                              {formatMoney(variant.selling_price)}
                            </strong>
                            <button
                              type="button"
                              disabled={!canAdd || Boolean(pendingAttempt)}
                              onClick={() => addToCart(product, variant)}
                              aria-label={`Add ${product.name} ${getVariantLabel(variant)} to sale`}
                            >
                              <Plus size={15} />
                              Add
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </article>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="admin-pos-pagination">
              <button
                type="button"
                disabled={pageNumber <= 1 || catalogueLoading}
                onClick={() => setPage(current => Math.max(1, current - 1))}
              >
                <ChevronLeft size={16} />
                Previous
              </button>
              <span>Page {pageNumber} of {totalPages}</span>
              <button
                type="button"
                disabled={pageNumber >= totalPages || catalogueLoading}
                onClick={() => setPage(current => current + 1)}
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </section>

        <aside className="admin-pos-cart">
          <div className="admin-pos-section-heading">
            <div>
              <h3>Current sale</h3>
              <p>Review items before collecting payment.</p>
            </div>
            <span className="admin-pos-cart-count">
              <ShoppingCart size={15} />
              {cart.length}
            </span>
          </div>

          {cart.length === 0 ? (
            <div className="admin-pos-cart-empty">
              <ShoppingCart size={30} />
              <strong>Your sale is empty</strong>
              <p>Add products from the catalogue to get started.</p>
            </div>
          ) : (
            <div className="admin-pos-cart-items">
              {cart.map(item => (
                <div
                  className="admin-pos-cart-item"
                  key={item.variantId}
                >
                  <div className="admin-pos-cart-item-heading">
                    <div>
                      <strong>{item.productName}</strong>
                      <small>{item.sku} {item.packSize}</small>
                      <small>{formatMoney(item.unitPrice)} each</small>
                    </div>
                    <button
                      type="button"
                      className="admin-pos-remove"
                      aria-label={`Remove ${item.productName}`}
                      disabled={Boolean(pendingAttempt)}
                      onClick={() => removeCartItem(item.variantId)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="admin-pos-cart-item-bottom">
                    <div className="admin-pos-quantity">
                      <button
                        type="button"
                        disabled={item.quantity <= 1 || Boolean(pendingAttempt)}
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQuantity(
                          item.variantId,
                          item.quantity - 1
                        )}
                      >
                        <Minus size={13} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        disabled={
                          item.quantity >= item.availableQuantity ||
                          Boolean(pendingAttempt)
                        }
                        aria-label="Increase quantity"
                        onClick={() => updateCartQuantity(
                          item.variantId,
                          item.quantity + 1
                        )}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <strong>
                      {formatMoney(item.quantity * item.unitPrice)}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="admin-pos-totals">
            <div>
              <span>Subtotal</span>
              <strong>{formatMoney(subtotal)}</strong>
            </div>
            <div className="admin-pos-total">
              <span>Total</span>
              <strong>{formatMoney(subtotal)}</strong>
            </div>
          </div>

          <div className="admin-pos-payment">
            <h4>Payment method</h4>
            <div className="admin-pos-payment-methods">
              <button
                type="button"
                className={paymentMethod === 'CASH' ? 'active' : ''}
                disabled={Boolean(pendingAttempt)}
                onClick={() => setPaymentMethod('CASH')}
              >
                <Banknote size={18} />
                Cash
              </button>
              <button
                type="button"
                className={paymentMethod === 'MPESA' ? 'active' : ''}
                disabled={Boolean(pendingAttempt)}
                onClick={() => setPaymentMethod('MPESA')}
              >
                <CreditCard size={18} />
                M-Pesa
              </button>
            </div>

            {paymentMethod === 'CASH' ? (
              <>
                <label className="admin-form-field">
                  Amount received (KES)
                  <input
                    type="number"
                    min={subtotal}
                    step="0.01"
                    value={amountReceived}
                    disabled={Boolean(pendingAttempt)}
                    onChange={event => setAmountReceived(event.target.value)}
                    placeholder="Enter cash received"
                  />
                </label>
                <div className="admin-pos-change">
                  <span>Change due</span>
                  <strong>{formatMoney(change)}</strong>
                </div>
                {amountReceived !== '' &&
                  (!Number.isFinite(received) || received < subtotal) && (
                    <p className="admin-pos-validation">
                      Amount received must cover the sale total.
                    </p>
                  )}
              </>
            ) : (
              <>
                <label className="admin-form-field">
                  Customer M-Pesa phone number
                  <input
                    type="tel"
                    value={phoneNumber}
                    disabled={Boolean(pendingAttempt)}
                    onChange={event => setPhoneNumber(event.target.value)}
                    placeholder="07XX XXX XXX or 2547XXXXXXXX"
                  />
                </label>
                {cart.length === 0 && (
                  <p className="admin-pos-validation">
                    Add at least one product to the sale before sending an STK Push.
                  </p>
                )}
              </>
            )}
          </div>

          {pendingMpesa && (
            <p className="admin-pos-validation" role="status" style={{ color: '#1f5c35' }}>
              Waiting for customer M-Pesa PIN confirmation ({pendingMpesa.payment?.status})...
            </p>
          )}

          <button
            type="button"
            className="admin-primary-button admin-pos-complete"
            disabled={!canCompleteSale || Boolean(pendingMpesa)}
            onClick={completeSale}
          >
            {checkoutLoading
              ? <LoaderCircle size={17} className="admin-pos-spin" />
              : <CheckCircle2 size={17} />}
            {checkoutLoading
              ? 'Processing sale...'
              : pendingMpesa
                ? 'Awaiting M-Pesa PIN...'
                : paymentMethod === 'MPESA'
                  ? 'Send M-Pesa STK Push'
                  : 'Complete cash sale'}
          </button>

        </aside>
      </div>
    </div>
  )
}
