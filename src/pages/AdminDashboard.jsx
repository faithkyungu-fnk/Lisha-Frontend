import { useEffect, useState, useRef } from 'react'
import AdminProductsSection from '../components/admin/AdminProductsSection'
import AdminInventorySection from '../components/admin/AdminInventorySection'
import AdminOrdersSection from '../components/admin/AdminOrdersSection'
import AdminPosSection from '../components/admin/AdminPosSection'
import AdminCustomersSection from '../components/admin/AdminCustomersSection'
import AdminTrainingSection from '../components/admin/AdminTrainingSection'
import AdminStaffSection from '../components/admin/AdminStaffSection'
import {
  getAdminInventory,
  getAdminOrders,
  getAdminProducts,
  getAdminSalesReports,
} from '../services/adminService'
import { requestPasswordReset } from '../services/authService'
import VeterinaryManagementSection from '../components/veterinary/VeterinaryManagementSection'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, ShoppingCart, Package, Warehouse, ClipboardList,
  Users, UserCog, Stethoscope, GraduationCap, ChartNoAxesCombined,
  Settings as SettingsIcon, AlertTriangle, Menu, LogOut,
  Download, CalendarDays, ChevronRight,
  CircleDollarSign, Boxes, TrendingUp, Activity,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './AdminDashboard.css'

const navigation = [
  { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
  { id: 'pos', icon: ShoppingCart, label: 'POS & Sales' },
  { id: 'products', icon: Package, label: 'Products' },
  { id: 'inventory', icon: Warehouse, label: 'Inventory' },
  { id: 'orders', icon: ClipboardList, label: 'Orders' },
  { id: 'customers', icon: Users, label: 'Customers' },
  { id: 'staff', icon: UserCog, label: 'Staff' },
  { id: 'vet', icon: Stethoscope, label: 'Vet Bookings' },
  { id: 'training', icon: GraduationCap, label: 'Farmer Training' },
  { id: 'reports', icon: ChartNoAxesCombined, label: 'Reports' },
  { id: 'settings', icon: SettingsIcon, label: 'Settings' },
]

const initialBusiness = {
  name: 'Lisha Agrovet',
  activity: 'Agricultural and veterinary supplies',
  location: 'Tala, Machakos County, Kenya',
  address: 'Lisha Agrovet, Kisukioni Road, Tala, Machakos County, Kenya',
  phone: '+254 704 158848',
  email: 'lishaagrivita@gmail.com',
  startDate: '2026-10-01',
  openingTime: '07:30',
  closingTime: '19:00',
  description: 'Nourish. Grow. Thrive.',
}

function readBusiness() {
  try {
    const saved = localStorage.getItem('lisha-business-settings')
    return saved ? { ...initialBusiness, ...JSON.parse(saved) } : initialBusiness
  } catch {
    return initialBusiness
  }
}

function PageHeading({ eyebrow, title, description, children }) {
  return (
    <div className="admin-page-heading">
      <div>
        <span className="admin-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {children && <div className="admin-heading-actions">{children}</div>}
    </div>
  )
}

function MetricCard({ label, value = '—', note, icon: Icon }) {
  return (
    <article className="admin-metric">
      <div className="metric-top">
        <span>{label}</span>
        <span className="metric-icon"><Icon size={18} /></span>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  )
}

function EmptyState({ icon: Icon = ClipboardList, title, description }) {
  return (
    <div className="admin-empty">
      <span><Icon size={24} /></span>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  )
}

function Panel({ title, description, action, children, className = '' }) {
  return (
    <section className={`admin-panel ${className}`}>
      <div className="panel-heading">
        <div>
          <h3>{title}</h3>
          {description && <p>{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function SectionGrid({ children }) {
  return <div className="admin-content-grid">{children}</div>
}

function DataTable({ headers, children }) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-data-table">
        <thead>
          <tr>
            {headers.map(header => <th key={header}>{header}</th>)}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

function InfoItem({ label, value }) {
  return (
    <div className="admin-info-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function QuickAction({ label, icon: Icon, target, onNavigate }) {
  return (
    <button
      type="button"
      className="admin-quick-action"
      onClick={() => onNavigate(target)}
    >
      <span><Icon size={19} /></span>
      <strong>{label}</strong>
      <ChevronRight size={16} />
    </button>
  )
}

/* OVERVIEW */

function formatOverviewDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function formatOverviewStatus(value) {
  if (!value) return '—'
  return String(value).replaceAll('_', ' ')
}

function Overview({ onNavigate }) {
  const today = new Date().toLocaleDateString('en-KE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const [loading, setLoading] = useState(true)
  const [todaySales, setTodaySales] = useState(0)
  const [todayOrders, setTodayOrders] = useState(0)
  const [productCount, setProductCount] = useState(0)
  const [recentOrders, setRecentOrders] = useState([])
  const [inventoryAlerts, setInventoryAlerts] = useState([])

  useEffect(() => {
    let active = true
    const todayIso = getNairobiDate()

    async function loadOverview() {
      setLoading(true)

      const [reportRes, ordersRes, productsRes, inventoryRes] =
        await Promise.allSettled([
          getAdminSalesReports({ from: todayIso, to: todayIso }),
          getAdminOrders({ perPage: 20 }),
          getAdminProducts({ isActive: 'true', perPage: 1 }),
          getAdminInventory({ perPage: 100 }),
        ])

      if (!active) return

      let completedSalesCount = null

      if (reportRes.status === 'fulfilled') {
        const payload = reportRes.value?.data ?? reportRes.value
        const daily = payload?.daily || []
        const paymentMethods = payload?.payment_methods || []
        const revenue = daily.reduce(
          (total, item) => total + Number(item.revenue || 0),
          0,
        )
        completedSalesCount = paymentMethods.reduce(
          (total, item) => total + Number(item.completed_sales || 0),
          0,
        )
        setTodaySales(revenue)
      }

      if (ordersRes.status === 'fulfilled') {
        const orders = ordersRes.value?.items || []
        setRecentOrders(orders.slice(0, 6))
        const ordersToday = orders.filter(order => {
          if (!order.created_at) return false
          return getNairobiDate(new Date(order.created_at)) === todayIso
        }).length
        setTodayOrders(
          ordersToday > 0 || completedSalesCount === null
            ? ordersToday
            : completedSalesCount,
        )
      } else if (completedSalesCount !== null) {
        setTodayOrders(completedSalesCount)
      }

      if (productsRes.status === 'fulfilled') {
        const count =
          productsRes.value?.pagination?.total ??
          productsRes.value?.items?.length ??
          0
        setProductCount(count)
      }

      if (inventoryRes.status === 'fulfilled') {
        const items = inventoryRes.value?.items || []
        const alerts = items.filter(
          item =>
            item.stock_status === 'low_stock' ||
            item.stock_status === 'out_of_stock',
        )
        setInventoryAlerts(alerts)
      }

      setLoading(false)
    }

    loadOverview()

    return () => {
      active = false
    }
  }, [])

  const quickActions = [
    { label: 'Record a POS sale', icon: ShoppingCart, target: 'pos' },
    { label: 'View products', icon: Package, target: 'products' },
    { label: 'Manage inventory', icon: Warehouse, target: 'inventory' },
    { label: 'View orders', icon: ClipboardList, target: 'orders' },
    { label: 'Manage customers', icon: Users, target: 'customers' },
    { label: 'Manage staff', icon: UserCog, target: 'staff' },
  ]

  return (
    <>
      <div className="admin-welcome">
        <div>
          <span className="admin-eyebrow">BUSINESS OVERVIEW</span>
          <h2>Welcome back, Administrator</h2>
          <p>Your business command centre. Monitor operations and manage daily activities.</p>
        </div>
        <span className="admin-date"><CalendarDays size={15} /> {today}</span>
      </div>

      <div className="admin-metrics">
        <MetricCard
          label="Today's Sales"
          value={loading ? 'Loading…' : formatKes(todaySales)}
          note="Sales recorded today"
          icon={CircleDollarSign}
        />
        <MetricCard
          label="Orders"
          value={loading ? 'Loading…' : todayOrders.toLocaleString('en-KE')}
          note="Orders received today"
          icon={ClipboardList}
        />
        <MetricCard
          label="Products"
          value={loading ? 'Loading…' : productCount.toLocaleString('en-KE')}
          note="Active catalogue products"
          icon={Package}
        />
        <MetricCard
          label="Low Stock Items"
          value={loading ? 'Loading…' : inventoryAlerts.length.toLocaleString('en-KE')}
          note="Products requiring attention"
          icon={AlertTriangle}
        />
      </div>

      <Panel title="Quick Actions" description="Common tasks for managing your business">
        <div className="admin-quick-actions">
          {quickActions.map(item => (
            <QuickAction key={item.target} {...item} onNavigate={onNavigate} />
          ))}
        </div>
      </Panel>

      <SectionGrid>
        <Panel
          title="Recent Business Activity"
          description="Your latest sales, orders and operational activity"
          action={
            <button
              type="button"
              className="admin-secondary-button"
              onClick={() => onNavigate('orders')}
            >
              View orders
            </button>
          }
        >
          {loading ? (
            <EmptyState
              icon={Activity}
              title="Loading recent activity"
              description="Fetching your latest orders and sales."
            />
          ) : recentOrders.length ? (
            <div className="admin-overview-list">
              {recentOrders.map(order => (
                <div className="admin-overview-row" key={order.id || order.order_number}>
                  <div className="admin-overview-row-main">
                    <strong>{order.order_number}</strong>
                    <span>
                      {order.customer?.full_name || (order.channel === 'POS' ? 'Walk-in customer' : 'Customer')}
                      {' · '}
                      {formatOverviewDate(order.created_at)}
                    </span>
                  </div>
                  <div className="admin-overview-row-meta">
                    <strong>{formatKes(order.subtotal || 0)}</strong>
                    <span className="admin-overview-badge">{formatOverviewStatus(order.status)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Activity}
              title="No recent activity"
              description="Recorded business transactions and updates will appear here."
            />
          )}
        </Panel>

        <Panel
          title="Inventory Alerts"
          description="Products that may need restocking or review"
          action={
            <button
              type="button"
              className="admin-secondary-button"
              onClick={() => onNavigate('inventory')}
            >
              Manage stock
            </button>
          }
        >
          {loading ? (
            <EmptyState
              icon={Warehouse}
              title="Checking inventory"
              description="Looking for low-stock and out-of-stock products."
            />
          ) : inventoryAlerts.length ? (
            <div className="admin-overview-list">
              {inventoryAlerts.slice(0, 6).map(item => (
                <div className="admin-overview-row" key={item.variant_id || item.sku}>
                  <div className="admin-overview-row-main">
                    <strong>{item.product?.name || item.sku}</strong>
                    <span>
                      {item.sku}
                      {item.pack_size ? ` · ${item.pack_size} ${item.unit || ''}` : ''}
                    </span>
                  </div>
                  <div className="admin-overview-row-meta">
                    <strong>{Number(item.quantity_on_hand ?? 0)} left</strong>
                    <span
                      className={`admin-overview-badge ${
                        item.stock_status === 'out_of_stock' ? 'is-danger' : 'is-warning'
                      }`}
                    >
                      {item.stock_status === 'out_of_stock' ? 'Out of stock' : 'Low stock'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Warehouse}
              title="No inventory alerts"
              description="Low-stock and out-of-stock notifications will appear here."
            />
          )}
        </Panel>
      </SectionGrid>
    </>
  )
}

/* ORDERS */

function OrdersSection() {
  return <AdminOrdersSection />
}

/* VETERINARY SERVICES */

/* FARMER TRAINING */

/* REPORTS */

const REPORT_TIME_ZONE = 'Africa/Nairobi'
const MAX_REPORT_DAYS = 366

function getNairobiDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: REPORT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const values = Object.fromEntries(parts.map(part => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}`
}

function shiftDate(dateString, days) {
  const [year, month, day] = dateString.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10)
}

function getPresetRange(period) {
  const today = getNairobiDate()

  if (period === 'Yesterday') {
    const yesterday = shiftDate(today, -1)
    return { from: yesterday, to: yesterday }
  }

  if (period === 'This Week') {
    const weekday = new Date(`${today}T00:00:00Z`).getUTCDay()
    const mondayOffset = weekday === 0 ? -6 : 1 - weekday
    return { from: shiftDate(today, mondayOffset), to: today }
  }

  if (period === 'This Month') {
    return { from: `${today.slice(0, 7)}-01`, to: today }
  }

  if (period === 'Last 30 Days') {
    return { from: shiftDate(today, -29), to: today }
  }

  return { from: today, to: today }
}

function formatReportDate(value) {
  if (!value) return '—'

  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`))
}

function formatKes(value) {
  const amount = Number(value)

  if (!Number.isFinite(amount)) return '—'

  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 2,
  }).format(amount)
}

function csvCell(value) {
  let text = value === null || value === undefined ? '' : String(value)

  // Prevent spreadsheet formula injection without altering numeric values.
  if (typeof value === 'string' && /^[\s]*[=+@-]/.test(text)) {
    text = `'${text}`
  }

  return `"${text.replace(/"/g, '""')}"`
}

function exportReportCsv(report) {
  if (!report) return

  const rows = [
    ['Report', 'Sales performance'],
    ['From date', report.period?.from_date],
    ['To date', report.period?.to_date],
    ['Timezone', report.period?.timezone],
    [],
    ['Daily performance'],
    ['Date', 'Revenue (KES)', 'Units sold', 'Fully costed revenue (KES)', 'COGS (KES)', 'Gross profit (KES)'],
    ...(report.daily || []).map(item => [
      item.date,
      item.revenue,
      item.units_sold,
      item.fully_costed_revenue,
      item.cost_of_goods_sold,
      item.gross_profit,
    ]),
    [],
    ['Payment methods'],
    ['Method', 'Successful payments', 'Revenue (KES)'],
    ...(report.payment_methods || []).map(item => [
      item.method, item.completed_sales, item.revenue,
    ]),
    [],
    ['Sales channels'],
    ['Channel', 'Successful payments', 'Revenue (KES)'],
    ...(report.channels || []).map(item => [
      item.channel, item.completed_sales, item.revenue,
    ]),
    [],
    ['Top products'],
    ['Product', 'SKU', 'Quantity sold', 'Revenue (KES)'],
    ...(report.top_products || []).map(item => [
      item.product_name, item.sku, item.quantity_sold, item.revenue,
    ]),
    [],
    ['Profitability'],
    ['Metric', 'Value', 'Currency'],
    ['Fully costed orders', report.profitability?.fully_costed_orders, 'Orders'],
    ['Partially costed orders', report.profitability?.partially_costed_orders, 'Orders'],
    ['Uncosted orders', report.profitability?.uncosted_orders, 'Orders'],
    ['Fully costed revenue', report.profitability?.fully_costed_revenue, 'KES'],
    ['Partially costed revenue', report.profitability?.partially_costed_revenue, 'KES'],
    ['Uncosted revenue', report.profitability?.uncosted_revenue, 'KES'],
    ['Cost of goods sold', report.profitability?.cost_of_goods_sold, 'KES'],
    ['Gross profit on fully costed orders', report.profitability?.gross_profit, 'KES'],
    ['Gross margin on fully costed revenue (%)', report.profitability?.gross_margin_percent, '%'],
    ['Known cost on partial sales', report.profitability?.known_cost_on_partial_sales, 'KES'],
    ['Cost coverage', report.profitability?.cost_coverage_percent, '%'],
    ['Note', report.profitability?.note || 'Gross profit includes fully costed orders only.', ''],
  ]

  const csv = rows.map(row => row.map(csvCell).join(',')).join('\r\n')
  const blob = new Blob([`\uFEFF${csv}`], {
    type: 'text/csv;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = `lisha-sales-report-${report.period?.from_date || 'report'}-to-${report.period?.to_date || 'date'}.csv`

  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function ReportsSection() {
  const initialRange = getPresetRange('Today')

  const [period, setPeriod] = useState('Today')
  const [appliedRange, setAppliedRange] = useState(initialRange)
  const [customFrom, setCustomFrom] = useState(initialRange.from)
  const [customTo, setCustomTo] = useState(initialRange.to)
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [rangeError, setRangeError] = useState('')

  useEffect(() => {
    let active = true

    async function loadReport() {
      setLoading(true)
      setError('')

      try {
        const response = await getAdminSalesReports({
          from: appliedRange.from,
          to: appliedRange.to,
        })
        const payload = response?.data ?? response

        if (active) setReport(payload)
      } catch (requestError) {
        if (!active) return
        setReport(null)
        setError(requestError.message || 'Unable to load the sales report.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadReport()

    return () => {
      active = false
    }
  }, [appliedRange])

  const daily = report?.daily || []
  const paymentMethods = report?.payment_methods || []
  const channels = report?.channels || []
  const topProducts = report?.top_products || []

  const revenue = daily.reduce(
    (total, item) => total + Number(item.revenue || 0),
    0,
  )
  const unitsSold = daily.reduce(
    (total, item) => total + Number(item.units_sold || 0),
    0,
  )
  const completedSales = paymentMethods.reduce(
    (total, item) => total + Number(item.completed_sales || 0),
    0,
  )
  const averageOrderValue = completedSales ? revenue / completedSales : 0
  const maxDailyRevenue = Math.max(
    1,
    ...daily.map(item => Number(item.revenue || 0)),
  )

  function choosePeriod(nextPeriod) {
    setPeriod(nextPeriod)
    setRangeError('')

    if (nextPeriod !== 'Custom Date Range') {
      setAppliedRange(getPresetRange(nextPeriod))
    }
  }

  function applyCustomRange() {
    if (!customFrom || !customTo) {
      setRangeError('Choose both a start date and an end date.')
      return
    }

    if (customFrom > customTo) {
      setRangeError('The start date cannot be later than the end date.')
      return
    }

    if (customTo > getNairobiDate()) {
      setRangeError('The end date cannot be in the future.')
      return
    }

    const [startYear, startMonth, startDay] = customFrom.split('-').map(Number)
    const [endYear, endMonth, endDay] = customTo.split('-').map(Number)
    const start = Date.UTC(startYear, startMonth - 1, startDay)
    const end = Date.UTC(endYear, endMonth - 1, endDay)
    const days = Math.round((end - start) / 86400000) + 1

    if (days > MAX_REPORT_DAYS) {
      setRangeError(`Choose a date range of ${MAX_REPORT_DAYS} days or fewer.`)
      return
    }

    setRangeError('')
    setAppliedRange({ from: customFrom, to: customTo })
  }

  return (
    <>
      <PageHeading
        eyebrow="BUSINESS PERFORMANCE"
        title="Reports & Analytics"
        description="Review recorded sales performance using successful payments and inventory sales movements."
      >
        <button
          type="button"
          className="admin-secondary-button"
          onClick={() => exportReportCsv(report)}
          disabled={!report || loading}
        >
          <Download size={16} />
          Export CSV
        </button>
      </PageHeading>

      <Panel
        title="Reporting Period"
        description={`Dates use ${REPORT_TIME_ZONE}. Reports support up to ${MAX_REPORT_DAYS} days.`}
      >
        <div className="admin-report-filters" role="group" aria-label="Reporting period">
          {[
            'Today',
            'Yesterday',
            'This Week',
            'This Month',
            'Last 30 Days',
            'Custom Date Range',
          ].map(option => (
            <button
              type="button"
              key={option}
              className={`admin-report-period${period === option ? ' active' : ''}`}
              aria-pressed={period === option}
              onClick={() => choosePeriod(option)}
            >
              {option}
            </button>
          ))}
        </div>

        {period === 'Custom Date Range' && (
          <div className="admin-report-custom-range">
            <label>
              Start date
              <input
                type="date"
                value={customFrom}
                max={getNairobiDate()}
                onChange={event => setCustomFrom(event.target.value)}
              />
            </label>

            <label>
              End date
              <input
                type="date"
                value={customTo}
                min={customFrom || undefined}
                max={getNairobiDate()}
                onChange={event => setCustomTo(event.target.value)}
              />
            </label>

            <button
              type="button"
              className="admin-primary-button"
              onClick={applyCustomRange}
            >
              Apply dates
            </button>
          </div>
        )}

        {rangeError && (
          <p className="admin-form-error" role="alert">{rangeError}</p>
        )}

        <p className="admin-report-range">
          Showing {formatReportDate(appliedRange.from)} – {formatReportDate(appliedRange.to)}
        </p>
      </Panel>

      {error && (
        <div className="admin-report-alert" role="alert">
          <strong>Could not load reports</strong>
          <p>{error}</p>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => setAppliedRange(current => ({ ...current }))}
          >
            Try again
          </button>
        </div>
      )}

      <div className="admin-metrics">
        <MetricCard
          label="Successful Payment Revenue"
          value={loading ? 'Loading…' : formatKes(revenue)}
          note="Recorded successful payments"
          icon={CircleDollarSign}
        />
        <MetricCard
          label="Completed Sales"
          value={loading ? 'Loading…' : completedSales.toLocaleString('en-KE')}
          note="One successful payment per paid order"
          icon={ClipboardList}
        />
        <MetricCard
          label="Units Sold"
          value={loading ? 'Loading…' : unitsSold.toLocaleString('en-KE')}
          note="From recorded sale stock movements"
          icon={Boxes}
        />
        <MetricCard
          label="Average Order Value"
          value={loading ? 'Loading…' : formatKes(averageOrderValue)}
          note="Revenue divided by completed sales"
          icon={TrendingUp}
        />
      </div>

      <Panel
        title="Daily Sales Performance"
        description="Revenue is grouped by successful payment date; units sold by stock-movement date."
      >
        {loading ? (
          <EmptyState
            title="Loading daily performance"
            description="Fetching the selected reporting period."
          />
        ) : daily.length ? (
          <div className="admin-report-daily">
            {daily.map(item => {
              const amount = Number(item.revenue || 0)
              const width = amount
                ? Math.max(2, (amount / maxDailyRevenue) * 100)
                : 0

              return (
                <div className="admin-report-day" key={item.date}>
                  <div className="admin-report-day-heading">
                    <strong>{formatReportDate(item.date)}</strong>
                    <span>
                      {formatKes(amount)} · {Number(item.units_sold || 0)} units
                    </span>
                  </div>
                  <div className="admin-report-bar-track">
                    <span style={{ width: `${width}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <EmptyState
            title="No sales in this period"
            description="No daily sales records were returned for these dates."
          />
        )}
      </Panel>

      <div className="admin-report-breakdown-grid">
        <Panel
          title="Payment Methods"
          description="Successful payments grouped by method"
        >
          {loading ? (
            <EmptyState
              title="Loading payment methods"
              description="Fetching payment breakdown."
            />
          ) : paymentMethods.length ? (
            <DataTable headers={['Method', 'Sales', 'Revenue']}>
              {paymentMethods.map(item => (
                <tr key={item.method}>
                  <td>{item.method === 'MPESA' ? 'M-Pesa' : item.method}</td>
                  <td>{Number(item.completed_sales || 0).toLocaleString('en-KE')}</td>
                  <td>{formatKes(item.revenue)}</td>
                </tr>
              ))}
            </DataTable>
          ) : (
            <EmptyState
              title="No payment records"
              description="There are no successful payments for this period."
            />
          )}
        </Panel>

        <Panel
          title="Sales Channels"
          description="Successful payments grouped by order channel"
        >
          {loading ? (
            <EmptyState
              title="Loading sales channels"
              description="Fetching channel breakdown."
            />
          ) : channels.length ? (
            <DataTable headers={['Channel', 'Sales', 'Revenue']}>
              {channels.map(item => (
                <tr key={item.channel || 'unknown'}>
                  <td>{item.channel || 'Unspecified'}</td>
                  <td>{Number(item.completed_sales || 0).toLocaleString('en-KE')}</td>
                  <td>{formatKes(item.revenue)}</td>
                </tr>
              ))}
            </DataTable>
          ) : (
            <EmptyState
              title="No channel records"
              description="There are no successful sales for this period."
            />
          )}
        </Panel>
      </div>

      <Panel
        title="Top-Selling Products"
        description="Top 10 products ranked by quantity sold"
      >
        {loading ? (
          <EmptyState
            title="Loading products"
            description="Fetching product performance."
          />
        ) : topProducts.length ? (
          <DataTable headers={['Product', 'SKU', 'Quantity sold', 'Revenue']}>
            {topProducts.map(item => (
              <tr key={`${item.product_id}-${item.sku}`}>
                <td>{item.product_name}</td>
                <td>{item.sku || '—'}</td>
                <td>{Number(item.quantity_sold || 0).toLocaleString('en-KE')}</td>
                <td>{formatKes(item.revenue)}</td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <EmptyState
            title="No product sales"
            description="No product sales were recorded for this period."
          />
        )}
      </Panel>

      <Panel
        title="Profitability"
        description="Gross profit is calculated only for orders whose entire sale quantity has a recorded FIFO cost."
      >
        {loading ? (
          <EmptyState
            title="Loading profitability"
            description="Calculating cost coverage and gross profit."
          />
        ) : (
          <>
            <div className="admin-metrics">
              <MetricCard
                label="Gross Profit"
                value={formatKes(report?.profitability?.gross_profit)}
                note="Fully costed orders only"
                icon={TrendingUp}
              />
              <MetricCard
                label="Gross Margin"
                value={
                  report?.profitability?.gross_margin_percent == null
                    ? '—'
                    : `${Number(report.profitability.gross_margin_percent).toFixed(2)}%`
                }
                note="On fully costed revenue"
                icon={CircleDollarSign}
              />
              <MetricCard
                label="Cost of Goods Sold"
                value={formatKes(report?.profitability?.cost_of_goods_sold)}
                note="FIFO inventory cost"
                icon={Boxes}
              />
              <MetricCard
                label="Cost Coverage"
                value={
                  report?.profitability?.cost_coverage_percent == null
                    ? '—'
                    : `${Number(report.profitability.cost_coverage_percent).toFixed(2)}%`
                }
                note="Revenue from fully costed orders"
                icon={ClipboardList}
              />
            </div>

            <div className="admin-report-profit">
              <DataTable headers={['Cost coverage category', 'Orders', 'Revenue']}>
                <tr>
                  <td>Fully costed</td>
                  <td>{Number(report?.profitability?.fully_costed_orders || 0).toLocaleString('en-KE')}</td>
                  <td>{formatKes(report?.profitability?.fully_costed_revenue)}</td>
                </tr>
                <tr>
                  <td>Partially costed</td>
                  <td>{Number(report?.profitability?.partially_costed_orders || 0).toLocaleString('en-KE')}</td>
                  <td>{formatKes(report?.profitability?.partially_costed_revenue)}</td>
                </tr>
                <tr>
                  <td>Uncosted</td>
                  <td>{Number(report?.profitability?.uncosted_orders || 0).toLocaleString('en-KE')}</td>
                  <td>{formatKes(report?.profitability?.uncosted_revenue)}</td>
                </tr>
              </DataTable>

            </div>
          </>
        )}
      </Panel>
    </>
  )
}

/* SETTINGS */

function Settings() {
  const [business, setBusiness] = useState(readBusiness)
  const [message, setMessage] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [resetSending, setResetSending] = useState(false)
  const [resetStatus, setResetStatus] = useState('')
  const [resetError, setResetError] = useState('')
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    if (loggingOut) return

    setLoggingOut(true)
    setLogoutError('')

    try {
      await logout()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(error.message || 'Could not log out. Please try again.')
      setLoggingOut(false)
    }
  }

  function updateField(event) {
    const { name, value } = event.target
    setBusiness(current => ({ ...current, [name]: value }))
    setMessage('')
  }

  async function handleAdminPasswordReset() {
    if (resetSending) return

    if (!user?.email) {
      navigate('/forgot-password')
      return
    }

    setResetSending(true)
    setResetStatus('')
    setResetError('')

    try {
      await requestPasswordReset(user.email)
      setResetStatus(`Password reset link sent to ${user.email}.`)
    } catch (requestError) {
      setResetError(
        requestError?.message ||
          'Could not send password reset email right now.'
      )
    } finally {
      setResetSending(false)
    }
  }

  function saveSettings(event) {
    event.preventDefault()

    if (!business.name.trim()) {
      setMessage('Business name is required.')
      return
    }

    if (business.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(business.email)) {
      setMessage('Enter a valid email address.')
      return
    }

    try {
      localStorage.setItem('lisha-business-settings', JSON.stringify(business))
      setMessage('Business settings saved successfully on this device.')
    } catch {
      setMessage('Settings could not be saved in this browser.')
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="BUSINESS CONFIGURATION"
        title="Settings"
        description="Manage business information, operating preferences and your administrator session."
      />

      <form className="admin-panel admin-settings-form" onSubmit={saveSettings}>
        <div className="settings-section">
          <h3>Business Information</h3>
          <p>General information about your business.</p>

          <div className="admin-form-grid">
            <label>
              Business name
              <input name="name" value={business.name} onChange={updateField} required />
            </label>
            <label>
              Business activity
              <input name="activity" value={business.activity} onChange={updateField} />
            </label>
            <label>
              Business start date
              <input type="date" name="startDate" value={business.startDate} onChange={updateField} />
            </label>
            <label>
              Tagline
              <input name="description" value={business.description} onChange={updateField} />
            </label>
          </div>
        </div>

        <div className="settings-section">
          <h3>Contact Information</h3>
          <p>How customers can reach your business.</p>

          <div className="admin-form-grid">
            <label>
              Phone number
              <input name="phone" value={business.phone} onChange={updateField} placeholder="+254..." />
            </label>
            <label>
              Business email
              <input type="email" name="email" value={business.email} onChange={updateField} />
            </label>
          </div>
        </div>

        <div className="settings-section">
          <h3>Business Location</h3>
          <p>Where customers can find your business.</p>

          <div className="admin-form-grid">
            <label>
              Location / Town
              <input name="location" value={business.location} onChange={updateField} />
            </label>
            <label>
              Physical address / Landmark
              <input name="address" value={business.address} onChange={updateField} />
            </label>
          </div>
        </div>

        <div className="settings-section">
          <h3>Operating Hours</h3>
          <p>Set your normal business opening and closing times.</p>

          <div className="admin-form-grid">
            <label>
              Opening time
              <input type="time" name="openingTime" value={business.openingTime} onChange={updateField} />
            </label>
            <label>
              Closing time
              <input type="time" name="closingTime" value={business.closingTime} onChange={updateField} />
            </label>
          </div>
        </div>

        <div className="settings-section">
          <h3>Operations & System Preferences</h3>
          <p>Configuration areas planned for the next implementation stage.</p>

          <div className="admin-info-grid">
            <InfoItem label="Currency" value="KES — Kenyan Shilling" />
            <InfoItem label="Timezone" value="Africa/Nairobi" />
            <InfoItem label="Inventory" value="Reorder thresholds and stock alerts" />
            <InfoItem label="Orders" value="Payment and collection settings" />
            <InfoItem label="Staff access" value="Staff accounts, roles and permissions" />
            <InfoItem label="Notifications" value="Business and operational alerts" />
          </div>
        </div>

        {message && (
          <p className={message.includes('successfully') ? 'admin-success' : 'admin-error'} role="status">
            {message}
          </p>
        )}

        <div className="settings-actions">
          <button type="submit" className="admin-primary-button">Save Changes</button>
        </div>
      </form>

      <Panel title="Account & Security" description="Your administrator account and current session">
        <div className="admin-info-grid">
          <InfoItem label="Signed-in account" value={user?.full_name || user?.email || 'Administrator'} />
          <InfoItem label="Account role" value={user?.role || 'Admin'} />
          <InfoItem label="Session" value="Currently signed in" />
          <InfoItem label="Security" value="Sign out when using a shared device" />
        </div>

        {logoutError && <p className="admin-error" role="alert">{logoutError}</p>}
        {resetStatus && <p className="admin-success" role="status">{resetStatus}</p>}
        {resetError && <p className="admin-error" role="alert">{resetError}</p>}

        <div className="settings-actions" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={handleAdminPasswordReset}
            disabled={resetSending}
          >
            {resetSending ? 'Sending reset link…' : 'Send password reset link'}
          </button>

          <button
            type="button"
            className="admin-logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={16} />
            {loggingOut ? 'Signing out…' : 'Log out'}
          </button>
        </div>
      </Panel>
    </>
  )
}

/* DASHBOARD SHELL */

export default function AdminDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const sidebarCloseTimer = useRef(null)

  function openSidebar() {
    clearTimeout(sidebarCloseTimer.current)
    setSidebarOpen(true)
  }

  function scheduleSidebarClose() {
    clearTimeout(sidebarCloseTimer.current)

    sidebarCloseTimer.current = setTimeout(() => {
      if (window.matchMedia('(min-width: 761px)').matches) {
        setSidebarOpen(false)
      }
    }, 180)
  }

  useEffect(() => {
    return () => clearTimeout(sidebarCloseTimer.current)
  }, [])


  // Keep the open section in the address bar so a page refresh stays on it.
  const requestedSection = location.pathname
    .replace(/^\/admin\/?/, '')
    .split('/')[0]
  const activeSection = navigation.some(item => item.id === requestedSection)
    ? requestedSection
    : 'overview'

  function navigateTo(section) {
    setSidebarOpen(false)
    navigate(section === 'overview' ? '/admin' : `/admin/${section}`)
  }

  function renderSection() {
    switch (activeSection) {
      case 'overview':
        return <Overview onNavigate={navigateTo} />
      case 'pos':
        return <AdminPosSection />
      case 'products':
        return <AdminProductsSection />
      case 'inventory':
        return <AdminInventorySection />
      case 'orders':
        return <OrdersSection />
      case 'customers':
        return <AdminCustomersSection />
      case 'staff':
        return <AdminStaffSection />
      case 'vet':
        return <VeterinaryManagementSection />
      case 'training':
        return <AdminTrainingSection />
      case 'reports':
        return <ReportsSection />
      case 'settings':
        return <Settings />
      default:
        return <Overview onNavigate={navigateTo} />
    }
  }

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <button
          type="button"
          className="admin-mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        id="admin-sidebar"
        aria-hidden={!sidebarOpen}
        inert={!sidebarOpen}
        className={`admin-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}
        onMouseEnter={openSidebar}
        onMouseLeave={scheduleSidebarClose}
      >
        <div className="admin-brand">
          <div className="admin-brand-mark">L</div>
          <div>
            <strong>LISHA</strong>
            <span>AGROVET ADMIN</span>
          </div>
        </div>

        <div className="admin-nav-label">WORKSPACE</div>

        <nav className="admin-navigation" aria-label="Admin navigation">
          {navigation.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-item ${activeSection === item.id ? 'active' : ''}`}
                aria-current={activeSection === item.id ? 'page' : undefined}
                onClick={() => navigateTo(item.id)}
              >
                <span className="nav-icon"><Icon size={18} strokeWidth={1.9} /></span>
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <span className="admin-status-dot" />
          <span>Admin workspace</span>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-menu-button"
            onClick={() => {
              if (window.matchMedia('(max-width: 760px)').matches) {
                setSidebarOpen(open => !open)
              }
            }}
            onMouseEnter={openSidebar}
            onMouseLeave={scheduleSidebarClose}
            onFocus={openSidebar}
            aria-controls="admin-sidebar"
            aria-expanded={sidebarOpen}
            aria-label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
          >
            <Menu size={21} />
          </button>

          <div className="admin-profile">
            <div className="admin-avatar">
              {(user?.full_name || user?.email || 'A').charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user?.full_name || 'Administrator'}</strong>
              <span>{user?.role || 'Admin'} workspace</span>
            </div>
          </div>
        </header>

        <div className="admin-page-content">
          {renderSection()}
        </div>
      </main>
    </div>
  )
}
