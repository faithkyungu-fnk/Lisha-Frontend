import { useCallback, useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react'
import {
  getAdminCustomer,
  getAdminCustomerOrders,
  getAdminCustomers,
  updateAdminCustomerStatus,
} from '../../services/adminService'
import { getMemoizedGetCall } from '../../services/apiClient'

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function formatMoney(value, currency = 'KES') {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '—'

  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}

function humanize(value) {
  if (!value) return '—'

  return String(value)
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function AccountStatus({ active }) {
  return (
    <span className={`admin-status ${active ? 'status-active' : 'status-inactive'}`}>
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

function CustomerDetails({ customerId, onClose, onStatusChanged }) {
  const [customer, setCustomer] = useState(null)
  const [orders, setOrders] = useState([])
  const [orderPagination, setOrderPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [updating, setUpdating] = useState(false)
  const [orderPage, setOrderPage] = useState(1)

  useEffect(() => {
    let cancelled = false

    async function fetchDetails() {
      try {
        const [customerResult, orderResult] = await Promise.all([
          getAdminCustomer(customerId),
          getAdminCustomerOrders(customerId, {
            page: orderPage,
            perPage: 10,
          }),
        ])

        if (cancelled) return

        setCustomer(customerResult)
        setOrders(orderResult.items)
        setOrderPagination(orderResult.pagination)
        setError('')
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message || 'Could not load customer details.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchDetails()

    return () => {
      cancelled = true
    }
  }, [customerId, orderPage])

  async function handleStatusChange() {
    if (!customer) return

    const nextStatus = !customer.is_active
    const action = nextStatus ? 'activate' : 'deactivate'

    if (!window.confirm(
      `Are you sure you want to ${action} ${customer.full_name}'s account?`,
    )) return

    setUpdating(true)
    setActionError('')

    try {
      const updated = await updateAdminCustomerStatus(
        customer.id,
        nextStatus,
      )

      setCustomer(current => ({ ...current, ...updated }))
      onStatusChanged(updated)
    } catch (updateError) {
      setActionError(
        updateError.message || 'Could not update customer status.',
      )
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div
      className="admin-customer-overlay"
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="admin-customer-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-detail-title"
      >
        <div className="admin-customer-drawer-heading">
          <div>
            <span className="admin-eyebrow">CUSTOMER PROFILE</span>
            <h3 id="customer-detail-title">
              {customer?.full_name || 'Customer details'}
            </h3>
          </div>

          <button
            type="button"
            className="admin-icon-button"
            onClick={onClose}
            aria-label="Close customer details"
          >
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <p className="admin-note">Loading customer information...</p>
        ) : error ? (
          <p className="admin-error" role="alert">{error}</p>
        ) : customer ? (
          <>
            {actionError && (
              <p className="admin-error" role="alert">{actionError}</p>
            )}

            <section className="admin-customer-profile">
              <div className="admin-customer-avatar">
                <UserRound size={25} />
              </div>

              <div>
                <h4>{customer.full_name}</h4>
                <AccountStatus active={customer.is_active} />
              </div>
            </section>

            <section className="admin-customer-detail-section">
              <h4>Contact information</h4>
              <dl>
                <div>
                  <dt>Email address</dt>
                  <dd>{customer.email || 'Not provided'}</dd>
                </div>
                <div>
                  <dt>Phone number</dt>
                  <dd>{customer.phone || 'Not provided'}</dd>
                </div>
                <div>
                  <dt>Email verified</dt>
                  <dd>{customer.email_verified ? 'Yes' : 'No'}</dd>
                </div>
                <div>
                  <dt>Phone verified</dt>
                  <dd>{customer.phone_verified ? 'Yes' : 'No'}</dd>
                </div>
                <div>
                  <dt>Registered</dt>
                  <dd>{formatDate(customer.created_at)}</dd>
                </div>
                <div>
                  <dt>Online orders</dt>
                  <dd>{customer.online_order_count ?? 0}</dd>
                </div>
              </dl>
            </section>

            <section className="admin-customer-detail-section">
              <div className="admin-customer-section-heading">
                <h4>Online order history</h4>
                <span>{orderPagination?.total ?? 0} orders</span>
              </div>

              {orders.length ? (
                <div className="admin-table-wrap">
                  <table className="admin-data-table">
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(order => (
                        <tr key={order.id}>
                          <td>{order.order_number}</td>
                          <td>{formatDate(order.created_at)}</td>
                          <td>{humanize(order.status)}</td>
                          <td>{formatMoney(order.subtotal, order.currency)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="admin-note">
                  No online orders have been recorded for this customer.
                </p>
              )}

              {orderPagination && orderPagination.total_pages > 1 && (
                <div className="admin-pagination">
                  <span>
                    Page {orderPagination.page} of {orderPagination.total_pages}
                  </span>
                  <div>
                    <button
                      type="button"
                      className="admin-filter-button"
                      disabled={orderPage <= 1}
                      onClick={() => setOrderPage(page => page - 1)}
                      aria-label="Previous customer order page"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      className="admin-filter-button"
                      disabled={orderPage >= orderPagination.total_pages}
                      onClick={() => setOrderPage(page => page + 1)}
                      aria-label="Next customer order page"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </section>

            <section className="admin-customer-actions">
              <div>
                <ShieldCheck size={18} />
                <span>Account access</span>
              </div>

              <button
                type="button"
                className={customer.is_active
                  ? 'admin-customer-danger-button'
                  : 'admin-primary-button'}
                disabled={updating}
                onClick={handleStatusChange}
              >
                {updating
                  ? 'Updating...'
                  : customer.is_active
                    ? 'Deactivate account'
                    : 'Activate account'}
              </button>
            </section>
          </>
        ) : null}
      </section>
    </div>
  )
}

export default function AdminCustomersSection() {
  const [customers, setCustomers] = useState([])
  const [pagination, setPagination] = useState(null)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedCustomerId, setSelectedCustomerId] = useState(null)

  const loadCustomers = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const result = await getAdminCustomers({
        search: search.trim(),
        isActive: status,
        page,
        perPage: 20,
      })

      setCustomers(result.items)
      setPagination(result.pagination)
    } catch (loadError) {
      setError(loadError.message || 'Could not load customers.')
    } finally {
      setLoading(false)
    }
  }, [search, status, page])

  // Deduplicate repeated refresh clicks during a slow network round trip.
    const safeLoadCustomers = useCallback(() => {
    return getMemoizedGetCall('/admin/customers', {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    })().then(response => {
      const items = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : []

      const pagination = response?.pagination || null

      setCustomers(items)
      setPagination(pagination)
      setError('')
    }).catch(loadError => {
      setError(loadError.message || 'Could not load customers.')
    })
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(loadCustomers, search ? 300 : 0)
    return () => window.clearTimeout(timer)
  }, [loadCustomers, refreshKey, search])

  function handleSearchChange(event) {
    setSearch(event.target.value)
    setPage(1)
  }

  function handleStatusChange(event) {
    setStatus(event.target.value)
    setPage(1)
  }

  function handleCustomerStatusChanged(updated) {
    setCustomers(current => current.map(customer => (
      customer.id === updated.id
        ? { ...customer, is_active: updated.is_active }
        : customer
    )))
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">CUSTOMER RELATIONSHIPS</span>
          <h2>Customers</h2>
          <p>
            Review customer accounts, contact information and online order history.
          </p>
        </div>

        <div className="admin-heading-actions">
          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => setRefreshKey(key => key + 1)}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      <div className="admin-metrics">
        <article className="admin-metric">
          <div className="metric-top">
            <span>Customer accounts</span>
            <span className="metric-icon"><UserRound size={18} /></span>
          </div>
          <strong>{pagination?.total ?? '—'}</strong>
          <small>Accounts matching the current filters</small>
        </article>

        <article className="admin-metric">
          <div className="metric-top">
            <span>Active accounts</span>
            <span className="metric-icon"><ShieldCheck size={18} /></span>
          </div>
          <strong>
            {customers.filter(customer => customer.is_active).length}
          </strong>
          <small>Active accounts on this page</small>
        </article>
      </div>

      <section className="admin-panel">
        <div className="panel-heading">
          <div>
            <h3>Customer directory</h3>
            <p>Search and review registered customer accounts.</p>
          </div>
        </div>

        <div className="admin-toolbar admin-customer-toolbar">
          <label className="admin-search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search name, phone or email..."
              aria-label="Search customers"
            />
          </label>

          <select
            className="admin-customer-filter"
            value={status}
            onChange={handleStatusChange}
            aria-label="Filter customers by account status"
          >
            <option value="">All accounts</option>
            <option value="true">Active accounts</option>
            <option value="false">Inactive accounts</option>
          </select>
        </div>

        {error && <p className="admin-error" role="alert">{error}</p>}

        <div className="admin-table-wrap">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Registered</th>
                <th>Account status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="admin-table-empty">
                    Loading customer accounts...
                  </td>
                </tr>
              ) : customers.length ? (
                customers.map(customer => (
                  <tr key={customer.id}>
                    <td><strong>{customer.full_name}</strong></td>
                    <td>{customer.phone || '—'}</td>
                    <td>{customer.email || '—'}</td>
                    <td>{formatDate(customer.created_at)}</td>
                    <td><AccountStatus active={customer.is_active} /></td>
                    <td>
                      <button
                        type="button"
                        className="admin-table-action"
                        onClick={() => setSelectedCustomerId(customer.id)}
                        aria-label={`View ${customer.full_name}`}
                        title="View customer"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="admin-table-empty">
                    No customers match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {pagination && pagination.total_pages > 0 && (
          <div className="admin-pagination">
            <span>
              Showing {customers.length} of {pagination.total} customers
            </span>

            <div>
              <button
                type="button"
                className="admin-filter-button"
                disabled={loading || page <= 1}
                onClick={() => setPage(current => current - 1)}
                aria-label="Previous customer page"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="admin-customer-page-number">
                Page {pagination.page} of {pagination.total_pages}
              </span>

              <button
                type="button"
                className="admin-filter-button"
                disabled={loading || page >= pagination.total_pages}
                onClick={() => setPage(current => current + 1)}
                aria-label="Next customer page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {selectedCustomerId !== null && (
        <CustomerDetails
          customerId={selectedCustomerId}
          onClose={() => setSelectedCustomerId(null)}
          onStatusChanged={handleCustomerStatusChanged}
        />
      )}
    </>
  )
}
