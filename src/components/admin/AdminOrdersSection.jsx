import { useCallback, useEffect, useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  RefreshCw,
  Search,
  Truck,
  X,
} from 'lucide-react'
import {
  collectAdminOrder,
  getAdminOrder,
  getAdminOrders,
} from '../../services/adminService'

const ORDER_STATUSES = [
  ['PENDING_PAYMENT', 'Pending payment'],
  ['PAID', 'Paid'],
  ['PAYMENT_FAILED', 'Payment failed'],
  ['CANCELLED', 'Cancelled'],
  ['EXPIRED', 'Expired'],
]

const COLLECTION_STATUSES = [
  ['NOT_TRACKED', 'Not tracked'],
  ['NOT_APPLICABLE', 'Not applicable'],
  ['AWAITING_PAYMENT', 'Awaiting payment'],
  ['READY_FOR_COLLECTION', 'Ready for collection'],
  ['COLLECTED', 'Collected'],
  ['EXPIRED', 'Expired'],
  ['CANCELLED', 'Cancelled'],
]

function formatMoney(value, currency = 'KES') {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '—'

  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function label(value) {
  if (!value) return '—'
  return value
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function Status({ value }) {
  const normalized = String(value || '').toLowerCase()
  const positive = ['paid', 'collected'].includes(normalized)
  const negative = ['cancelled', 'expired', 'payment_failed'].includes(normalized)

  return (
    <span className={`admin-status ${positive ? 'status-active' : negative ? 'status-inactive' : ''}`}>
      {label(value)}
    </span>
  )
}

function OrderDetails({ order, loading, onClose, onCollected }) {
  const [collecting, setCollecting] = useState(false)
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  if (!order && !loading) return null

  const canCollect = order?.channel === 'ONLINE'
    && order?.status === 'PAID'
    && order?.collection_status === 'READY_FOR_COLLECTION'

  async function handleCollection() {
    if (!window.confirm(
      `Confirm that order ${order.order_number} has been physically handed over to the customer?`,
    )) return

    setCollecting(true)
    setActionError('')
    setActionMessage('')

    try {
      const result = await collectAdminOrder(order.id)
      setActionMessage(
        result.already_collected
          ? 'This order was already recorded as collected.'
          : 'Collection recorded successfully.',
      )
      await onCollected(order.id)
    } catch (error) {
      setActionError(error.message || 'Could not record collection.')
    } finally {
      setCollecting(false)
    }
  }

  return (
    <div className="admin-order-overlay" role="presentation" onMouseDown={event => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section
        className="admin-order-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-detail-title"
      >
        <div className="admin-order-drawer-heading">
          <div>
            <span className="admin-eyebrow">ORDER DETAILS</span>
            <h3 id="order-detail-title">
              {order?.order_number || 'Loading order...'}
            </h3>
          </div>
          <button type="button" className="admin-icon-button" onClick={onClose} aria-label="Close order details">
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <p className="admin-note">Loading order details...</p>
        ) : order ? (
          <>
            {actionError && <p className="admin-error" role="alert">{actionError}</p>}
            {actionMessage && <p className="admin-success" role="status">{actionMessage}</p>}

            <div className="admin-order-detail-grid">
              <div><small>Order status</small><Status value={order.status} /></div>
              <div><small>Collection status</small><Status value={order.collection_status} /></div>
              <div><small>Channel</small><strong>{label(order.channel)}</strong></div>
              <div><small>Payment method</small><strong>{label(order.payment_method)}</strong></div>
              <div><small>Order date</small><strong>{formatDate(order.created_at)}</strong></div>
              <div><small>Order total</small><strong>{formatMoney(order.subtotal, order.currency)}</strong></div>
            </div>

            <section className="admin-order-detail-section">
              <h4>Customer</h4>
              <p><strong>{order.customer?.full_name || 'Walk-in customer'}</strong></p>
              <p>{order.customer?.phone || order.delivery_phone || 'No phone recorded'}</p>
              <p>{order.customer?.email || 'No email recorded'}</p>
              {order.delivery_address && <p>{order.delivery_address}</p>}
              {order.customer_note && <p>Note: {order.customer_note}</p>}
            </section>

            <section className="admin-order-detail-section">
              <h4>Order items ({order.items?.length || 0})</h4>
              {order.items?.length ? (
                <div className="admin-order-items">
                  {order.items.map(item => (
                    <div className="admin-order-item" key={item.id}>
                      <div>
                        <strong>{item.product_name}</strong>
                        <small>{item.sku} · {item.pack_size} {item.unit} · Qty {item.quantity}</small>
                      </div>
                      <strong>{formatMoney(item.line_total, order.currency)}</strong>
                    </div>
                  ))}
                </div>
              ) : <p className="admin-note">No item details available.</p>}
            </section>

            <section className="admin-order-detail-section">
              <h4>Payments</h4>
              {order.payments?.length ? order.payments.map(payment => (
                <div className="admin-order-item" key={payment.id}>
                  <div>
                    <strong>{label(payment.method)} · {label(payment.status)}</strong>
                    <small>
                      {payment.mpesa_receipt_number || payment.phone_number || payment.provider || 'No reference'}
                    </small>
                    <small>{formatDate(payment.transaction_date || payment.created_at)}</small>
                  </div>
                  <strong>{formatMoney(payment.amount, order.currency)}</strong>
                </div>
              )) : <p className="admin-note">No payment records available.</p>}
            </section>

            {order.collection_status === 'COLLECTED' && (
              <section className="admin-order-detail-section">
                <h4>Collection audit</h4>
                <p>Collected at: {formatDate(order.collected_at)}</p>
                <p>Recorded by: {order.collected_by?.full_name || '—'}</p>
              </section>
            )}

            {canCollect && (
              <button
                type="button"
                className="admin-primary-button"
                onClick={handleCollection}
                disabled={collecting}
              >
                <Truck size={17} />
                {collecting ? 'Recording collection...' : 'Confirm customer collection'}
              </button>
            )}

            {order.channel === 'POS' && (
              <p className="admin-note">
                POS orders are completed through the point-of-sale workflow. This online collection action does not apply.
              </p>
            )}
          </>
        ) : null}
      </section>
    </div>
  )
}

export default function AdminOrdersSection() {
  const [orders, setOrders] = useState([])
  const [pagination, setPagination] = useState(null)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [channel, setChannel] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [collectionStatus, setCollectionStatus] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const result = await getAdminOrders({
        search: search.trim(),
        status,
        channel,
        paymentMethod,
        collectionStatus,
        fromDate,
        toDate,
        page,
        perPage: 20,
      })

      setOrders(result.items)
      setPagination(result.pagination)
    } catch (loadError) {
      setError(loadError.message || 'Could not load orders.')
    } finally {
      setLoading(false)
    }
  }, [search, status, channel, paymentMethod, collectionStatus, fromDate, toDate, page])

  useEffect(() => {
    const timer = window.setTimeout(loadOrders, search ? 300 : 0)
    return () => window.clearTimeout(timer)
  }, [loadOrders, refreshKey, search])

  async function openOrder(orderId) {
    setSelectedOrder(null)
    setDetailLoading(true)

    try {
      const order = await getAdminOrder(orderId)
      setSelectedOrder(order)
    } catch (loadError) {
      setError(loadError.message || 'Could not load order details.')
    } finally {
      setDetailLoading(false)
    }
  }

  async function refreshSelectedOrder(orderId) {
    const order = await getAdminOrder(orderId)
    setSelectedOrder(order)
    setRefreshKey(value => value + 1)
  }

  const totalOrders = pagination?.total ?? orders.length
  const pageCount = pagination?.total_pages ?? 1

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">ORDER MANAGEMENT</span>
          <h2>Orders</h2>
          <p>Review customer orders, payment records and collection progress.</p>
        </div>
        <div className="admin-heading-actions">
                    <button
            type="button"
            className="admin-secondary-button"
            onClick={() => setRefreshKey(value => value + 1)}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      <div className="admin-metrics">
        <article className="admin-metric">
          <div className="metric-top"><span>Matching Orders</span><ClipboardList size={18} /></div>
          <strong>{totalOrders}</strong>
          <small>Orders matching current filters</small>
        </article>
        <article className="admin-metric">
          <div className="metric-top"><span>Pending Payment</span></div>
          <strong>{orders.filter(order => order.status === 'PENDING_PAYMENT').length}</strong>
          <small>On this page</small>
        </article>
        <article className="admin-metric">
          <div className="metric-top"><span>Paid Orders</span></div>
          <strong>{orders.filter(order => order.status === 'PAID').length}</strong>
          <small>On this page</small>
        </article>
        <article className="admin-metric">
          <div className="metric-top"><span>Ready for Collection</span><Truck size={18} /></div>
          <strong>{orders.filter(order => order.collection_status === 'READY_FOR_COLLECTION').length}</strong>
          <small>On this page</small>
        </article>
      </div>

      <section className="admin-panel">
        <div className="panel-heading">
          <div>
            <h3>Order Register</h3>
            <p>Search and filter customer and POS orders</p>
          </div>
        </div>

        <div className="admin-toolbar admin-order-filters">
          <label className="admin-search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={event => { setSearch(event.target.value); setPage(1) }}
              placeholder="Order number, customer, phone or email..."
              aria-label="Search orders"
            />
          </label>

          <select className="admin-filter-button" value={status} onChange={event => { setStatus(event.target.value); setPage(1) }} aria-label="Filter by order status">
            <option value="">All order statuses</option>
            {ORDER_STATUSES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>

          <select className="admin-filter-button" value={channel} onChange={event => { setChannel(event.target.value); setPage(1) }} aria-label="Filter by order channel">
            <option value="">All channels</option>
            <option value="ONLINE">Online</option>
            <option value="POS">POS</option>
          </select>

          <select className="admin-filter-button" value={paymentMethod} onChange={event => { setPaymentMethod(event.target.value); setPage(1) }} aria-label="Filter by payment method">
            <option value="">All payment methods</option>
            <option value="MPESA">M-Pesa</option>
            <option value="CASH">Cash</option>
            <option value="UNSELECTED">Unselected</option>
          </select>

          <select className="admin-filter-button" value={collectionStatus} onChange={event => { setCollectionStatus(event.target.value); setPage(1) }} aria-label="Filter by collection status">
            <option value="">All collection statuses</option>
            {COLLECTION_STATUSES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>

          <label className="admin-date-filter">
            <CalendarDays size={15} />
            <input type="date" value={fromDate} max={toDate || undefined} onChange={event => { setFromDate(event.target.value); setPage(1) }} aria-label="From date" />
          </label>
          <label className="admin-date-filter">
            <CalendarDays size={15} />
            <input type="date" value={toDate} min={fromDate || undefined} onChange={event => { setToDate(event.target.value); setPage(1) }} aria-label="To date" />
          </label>
        </div>

        {error && <p className="admin-error" role="alert">{error}</p>}

        <div className="admin-table-wrap">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Order Number</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Channel</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Order Status</th>
                <th>Collection</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="admin-table-empty">Loading orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={9} className="admin-table-empty">No orders match the current filters.</td></tr>
              ) : orders.map(order => (
                <tr key={order.id}>
                  <td><strong>{order.order_number}</strong></td>
                  <td>
                    {order.customer?.full_name || (order.channel === 'POS' ? 'Walk-in customer' : '—')}
                    <small className="admin-cell-subtitle">{order.customer?.phone || order.delivery_phone || ''}</small>
                  </td>
                  <td>{formatDate(order.created_at)}</td>
                  <td>{label(order.channel)}</td>
                  <td>{formatMoney(order.subtotal, order.currency)}</td>
                  <td>{label(order.payment_method)}</td>
                  <td><Status value={order.status} /></td>
                  <td><Status value={order.collection_status} /></td>
                  <td>
                    <button type="button" className="admin-table-action" onClick={() => openOrder(order.id)}>
                      <Eye size={16} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="admin-pagination">
          <span>
            Page {pagination?.page ?? page} of {pageCount} · {totalOrders} matching orders
          </span>
          <div>
            <button
              type="button"
              className="admin-secondary-button"
              onClick={() => setPage(current => Math.max(1, current - 1))}
              disabled={loading || page <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <button
              type="button"
              className="admin-secondary-button"
              onClick={() => setPage(current => Math.min(pageCount, current + 1))}
              disabled={loading || page >= pageCount}
              aria-label="Next page"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {(selectedOrder || detailLoading) && (
        <OrderDetails
          order={selectedOrder}
          loading={detailLoading}
          onClose={() => {
            setSelectedOrder(null)
            setDetailLoading(false)
          }}
          onCollected={refreshSelectedOrder}
        />
      )}
    </>
  )
}
