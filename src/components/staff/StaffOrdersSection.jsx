import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  LoaderCircle,
  PackageCheck,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import {
  collectStaffOrder,
  getStaffOrder,
  getStaffOrders,
} from '../../services/staffService'

const PAGE_SIZE = 10

const STATUS_OPTIONS = [
  ['','All statuses'],
  ['PENDING_PAYMENT','Pending payment'],
  ['PAID','Paid'],
  ['PAYMENT_FAILED','Payment failed'],
  ['CANCELLED','Cancelled'],
  ['EXPIRED','Expired'],
]

const CHANNEL_OPTIONS = [
  ['','All channels'],
  ['ONLINE','Online'],
  ['POS','POS'],
]

const PAYMENT_OPTIONS = [
  ['','All payment methods'],
  ['UNSELECTED','Unselected'],
  ['CASH','Cash'],
  ['MPESA','M-Pesa'],
]

const COLLECTION_OPTIONS = [
  ['','All collection statuses'],
  ['NOT_TRACKED','Not tracked'],
  ['NOT_APPLICABLE','Not applicable'],
  ['AWAITING_PAYMENT','Awaiting payment'],
  ['READY_FOR_COLLECTION','Ready for collection'],
  ['COLLECTED','Collected'],
  ['EXPIRED','Expired'],
  ['CANCELLED','Cancelled'],
]

function formatMoney(value, currency = 'KES') {
  const amount = Number(value ?? 0)

  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)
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

function humanize(value) {
  return String(value || '—')
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function canCollect(order) {
  return (
    order?.channel === 'ONLINE' &&
    order?.status === 'PAID' &&
    order?.collection_status === 'READY_FOR_COLLECTION'
  )
}

function StatusPill({ value }) {
  const normalized = String(value || 'unknown').toLowerCase()

  return (
    <span className={`staff-status staff-status-${normalized}`}>
      {humanize(value)}
    </span>
  )
}

function OrderDetails({ order, onClose, onCollect, collecting }) {
  const [collectionError, setCollectionError] = useState('')

  const handleCollection = async () => {
    setCollectionError('')

    const confirmed = window.confirm(
      `Confirm that order ${order.order_number} has physically been handed over to the customer?`
    )

    if (!confirmed) return

    try {
      await onCollect(order)
    } catch (error) {
      setCollectionError(
        error?.message || 'Could not confirm collection. Please try again.'
      )
    }
  }

  return (
    <div className="staff-drawer-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <aside
        className="staff-order-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="staff-order-title"
      >
        <div className="staff-drawer-header">
          <div>
            <span className="staff-eyebrow">ORDER DETAILS</span>
            <h3 id="staff-order-title">{order.order_number}</h3>
          </div>
          <button
            type="button"
            className="staff-icon-button"
            onClick={onClose}
            aria-label="Close order details"
          >
            <X size={19} />
          </button>
        </div>

        <div className="staff-drawer-content">
          <div className="staff-detail-statuses">
            <StatusPill value={order.status} />
            <StatusPill value={order.collection_status} />
          </div>

          <section className="staff-detail-section">
            <h4>Order information</h4>
            <dl className="staff-detail-grid">
              <div><dt>Order number</dt><dd>{order.order_number}</dd></div>
              <div><dt>Channel</dt><dd>{humanize(order.channel)}</dd></div>
              <div><dt>Payment method</dt><dd>{humanize(order.payment_method)}</dd></div>
              <div><dt>Created</dt><dd>{formatDate(order.created_at)}</dd></div>
              <div><dt>Last updated</dt><dd>{formatDate(order.updated_at)}</dd></div>
            </dl>
          </section>

          <section className="staff-detail-section">
            <h4>Customer</h4>
            <dl className="staff-detail-grid">
              <div><dt>Name</dt><dd>{order.customer?.full_name || '—'}</dd></div>
              <div><dt>Phone</dt><dd>{order.customer?.phone || '—'}</dd></div>
            </dl>
          </section>

          {order.channel === 'POS' && (
            <section className="staff-detail-section">
              <h4>Cashier</h4>
              <p>{order.cashier?.full_name || '—'}</p>
            </section>
          )}

          <section className="staff-detail-section">
            <h4>Items</h4>
            {Array.isArray(order.items) && order.items.length > 0 ? (
              <div className="staff-detail-items">
                {order.items.map((item, index) => (
                  <div className="staff-detail-item" key={`${item.sku || item.product_name}-${index}`}>
                    <div>
                      <strong>{item.product_name}</strong>
                      <span>
                        {item.sku || 'No SKU'}
                        {item.pack_size ? ` · ${item.pack_size}` : ''}
                        {item.unit ? ` ${item.unit}` : ''}
                      </span>
                      <small>{item.quantity} × {formatMoney(item.unit_price, order.currency)}</small>
                    </div>
                    <strong>{formatMoney(item.line_total, order.currency)}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="staff-muted">No item details available.</p>
            )}
          </section>

          <section className="staff-detail-total">
            <span>Order subtotal</span>
            <strong>{formatMoney(order.subtotal, order.currency)}</strong>
          </section>

          {Array.isArray(order.payments) && order.payments.length > 0 && (
            <section className="staff-detail-section">
              <h4>Payment records</h4>
              {order.payments.map((payment, index) => (
                <div className="staff-payment-row" key={`${payment.method}-${index}`}>
                  <div>
                    <strong>{humanize(payment.method)}</strong>
                    <span>{humanize(payment.status)} · {formatDate(payment.transaction_date || payment.created_at)}</span>
                  </div>
                  <strong>{formatMoney(payment.amount, order.currency)}</strong>
                </div>
              ))}
            </section>
          )}

          {order.collection_status === 'COLLECTED' && (
            <section className="staff-collection-audit">
              <CheckCircle2 size={18} />
              <div>
                <strong>Collection recorded</strong>
                <span>{formatDate(order.collected_at)}</span>
                <span>Recorded by: {order.collected_by?.full_name || 'Staff member'}</span>
              </div>
            </section>
          )}

          {collectionError && (
            <p className="staff-inline-error" role="alert">
              <AlertCircle size={15} /> {collectionError}
            </p>
          )}

          {canCollect(order) && (
            <button
              type="button"
              className="staff-primary-button staff-collect-button"
              onClick={handleCollection}
              disabled={collecting}
            >
              {collecting
                ? <LoaderCircle size={16} className="staff-spin" />
                : <PackageCheck size={16} />}
              Confirm customer collection
            </button>
          )}
        </div>
      </aside>
    </div>
  )
}

export default function StaffOrdersSection() {
  const [orders, setOrders] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: PAGE_SIZE,
    total: 0,
    pages: 1,
  })
  const [searchInput, setSearchInput] = useState('')
  const [filters, setFilters] = useState({
    status: '',
    channel: '',
    payment_method: '',
    collection_status: '',
  })
  const [page, setPage] = useState(1)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [collecting, setCollecting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const loadOrders = useCallback(async () => {
    const result = await getStaffOrders({
      page,
      per_page: PAGE_SIZE,
      search: searchInput.trim(),
      ...filters,
    })

    setOrders(result.orders)
    setPagination(result.pagination)
    setError('')
  }, [page, searchInput, filters])

  useEffect(() => {
    let active = true

    const fetchOrders = async () => {
      try {
        const result = await getStaffOrders({
          page,
          per_page: PAGE_SIZE,
          search: searchInput.trim(),
          ...filters,
        })

        if (!active) return

        setOrders(result.orders)
        setPagination(result.pagination)
        setError('')
      } catch (requestError) {
        if (!active) return
        setError(requestError?.message || 'Could not load staff orders.')
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchOrders()

    return () => {
      active = false
    }
  }, [page, searchInput, filters, refreshKey])

  const openOrder = async (orderId) => {
    setDetailLoading(true)
    setSelectedOrder(null)
    setError('')

    try {
      const order = await getStaffOrder(orderId)
      setSelectedOrder(order)
    } catch (requestError) {
      setError(requestError?.message || 'Could not load order details.')
    } finally {
      setDetailLoading(false)
    }
  }

  const handleCollect = async (order) => {
    setCollecting(true)
    setNotice('')

    try {
      const result = await collectStaffOrder(order.id)
      const updatedOrder = result?.data ?? result?.order ?? null

      const refreshedOrder = updatedOrder?.items
        ? updatedOrder
        : await getStaffOrder(order.id)

      setSelectedOrder(refreshedOrder)
      setNotice(
        result?.already_collected
          ? 'This order was already recorded as collected.'
          : 'Customer collection successfully recorded.'
      )
      await loadOrders()
    } finally {
      setCollecting(false)
    }
  }

  const updateFilter = (key, value) => {
    setPage(1)
    setFilters((current) => ({ ...current, [key]: value }))
  }

  const applySearch = (event) => {
    event.preventDefault()
    setPage(1)
    setRefreshKey((current) => current + 1)
  }

  const readyCount = orders.filter(canCollect).length
  const collectedCount = orders.filter(
    (order) => order.collection_status === 'COLLECTED'
  ).length

  return (
    <section className="staff-orders">
      <div className="staff-page-heading">
        <div>
          <span className="staff-eyebrow">SALES OPERATIONS</span>
          <h2>Orders</h2>
          <p>View orders assigned to your staff access and manage customer collections.</p>
        </div>
        <button
          type="button"
          className="staff-secondary-button"
          onClick={() => setRefreshKey((current) => current + 1)}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? 'staff-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="staff-metrics staff-order-metrics">
        <article className="staff-metric">
          <span>Orders on this page</span>
          <strong>{orders.length}</strong>
          <small>Visible records</small>
        </article>
        <article className="staff-metric">
          <span>Total matching orders</span>
          <strong>{pagination.total ?? 0}</strong>
          <small>Across all pages</small>
        </article>
        <article className="staff-metric">
          <span>Ready for collection</span>
          <strong>{readyCount}</strong>
          <small>On this page</small>
        </article>
        <article className="staff-metric">
          <span>Collected</span>
          <strong>{collectedCount}</strong>
          <small>On this page</small>
        </article>
      </div>

      {notice && (
        <div className="staff-notice" role="status">
          <CheckCircle2 size={16} /> {notice}
          <button type="button" onClick={() => setNotice('')} aria-label="Dismiss notice">
            <X size={15} />
          </button>
        </div>
      )}

      <div className="staff-panel">
        <div className="staff-panel-heading">
          <div>
            <h3>Order register</h3>
            <p>Search and filter the orders available to your account.</p>
          </div>
          <span className="staff-record-count">{pagination.total ?? 0} records</span>
        </div>

        <form className="staff-order-toolbar" onSubmit={applySearch}>
          <label className="staff-search">
            <Search size={16} />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search order number or customer..."
              aria-label="Search orders"
            />
          </label>
          <button type="submit" className="staff-primary-button">
            Search
          </button>
          <button
            type="button"
            className="staff-secondary-button"
            onClick={() => {
              setSearchInput('')
              setFilters({
                status: '',
                channel: '',
                payment_method: '',
                collection_status: '',
              })
              setPage(1)
              setRefreshKey((current) => current + 1)
            }}
          >
            Clear
          </button>
        </form>

        <div className="staff-order-filters">
          <select value={filters.status} onChange={(event) => updateFilter('status', event.target.value)} aria-label="Filter by order status">
            {STATUS_OPTIONS.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
          <select value={filters.channel} onChange={(event) => updateFilter('channel', event.target.value)} aria-label="Filter by channel">
            {CHANNEL_OPTIONS.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
          <select value={filters.payment_method} onChange={(event) => updateFilter('payment_method', event.target.value)} aria-label="Filter by payment method">
            {PAYMENT_OPTIONS.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
          <select value={filters.collection_status} onChange={(event) => updateFilter('collection_status', event.target.value)} aria-label="Filter by collection status">
            {COLLECTION_OPTIONS.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
        </div>

        {error && (
          <div className="staff-error" role="alert">
            <AlertCircle size={17} />
            <span>{error}</span>
            <button type="button" onClick={() => setRefreshKey((current) => current + 1)}>Retry</button>
          </div>
        )}

        {detailLoading && (
          <div className="staff-loading">
            <LoaderCircle size={22} className="staff-spin" />
            Loading order details...
          </div>
        )}

        <div className="staff-table-wrap">
          <table className="staff-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Channel</th>
                <th>Amount</th>
                <th>Order status</th>
                <th>Collection</th>
                <th>Created</th>
                <th aria-label="Actions"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8" className="staff-table-message">
                  <LoaderCircle size={19} className="staff-spin" /> Loading orders...
                </td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan="8" className="staff-table-message">
                  <ClipboardList size={24} />
                  <strong>No orders found</strong>
                  <span>Try changing your search or filters.</span>
                </td></tr>
              ) : orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong className="staff-order-number">{order.order_number}</strong>
                    <small>#{order.id}</small>
                  </td>
                  <td>
                    <strong>{order.customer?.full_name || 'Walk-in customer'}</strong>
                    <small>{order.customer?.phone || 'No phone provided'}</small>
                  </td>
                  <td>{humanize(order.channel)}</td>
                  <td><strong>{formatMoney(order.subtotal, order.currency)}</strong></td>
                  <td><StatusPill value={order.status} /></td>
                  <td><StatusPill value={order.collection_status} /></td>
                  <td>{formatDate(order.created_at)}</td>
                  <td>
                    <button
                      type="button"
                      className="staff-view-button"
                      onClick={() => openOrder(order.id)}
                      aria-label={`View order ${order.order_number}`}
                    >
                      <Eye size={15} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="staff-pagination">
          <span>
            Page {pagination.page ?? page} of {Math.max(1, pagination.pages ?? 1)}
          </span>
          <div>
            <button
              type="button"
              className="staff-secondary-button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={loading || page <= 1}
            >
              <ChevronLeft size={15} /> Previous
            </button>
            <button
              type="button"
              className="staff-secondary-button"
              onClick={() => setPage((current) => current + 1)}
              disabled={loading || page >= (pagination.pages ?? 1)}
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {selectedOrder && (
        <OrderDetails
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onCollect={handleCollect}
          collecting={collecting}
        />
      )}
    </section>
  )
}
