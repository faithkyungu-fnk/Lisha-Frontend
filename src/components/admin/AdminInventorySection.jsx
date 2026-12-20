import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Activity,
  Boxes,
  Clock3,
  RefreshCw,
  Search,
  Truck,
  Warehouse,
} from 'lucide-react'
import {
  createInventoryMovement,
  getAdminInventory,
  getInventoryMovements,
  updateInventoryThreshold,
} from '../../services/adminService'

const MOVEMENT_TYPES = [
  { value: 'RECEIPT', label: 'Stock received' },
  { value: 'RETURN', label: 'Customer return' },
  { value: 'DAMAGE', label: 'Damaged stock' },
  { value: 'EXPIRY', label: 'Expired stock' },
  { value: 'ADJUSTMENT', label: 'Stock adjustment' },
]

function Metric({ label, value, note, icon: Icon }) {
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

function quantity(value) {
  const parsed = Number(value)
  return Number.isFinite(parsed)
    ? new Intl.NumberFormat('en-KE', { maximumFractionDigits: 3 }).format(parsed)
    : '—'
}

function statusLabel(status) {
  return {
    in_stock: 'In stock',
    low_stock: 'Low stock',
    out_of_stock: 'Out of stock',
  }[status] || status || 'Unknown'
}

function formatKes(value) {
  if (value === null || value === undefined || value === '') return 'Uncosted'

  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return 'Unavailable'

  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(parsed)
}

function MovementCosting({ movement }) {
  const costing = movement.costing || {}
  const type = movement.movement_type
  const isConsumption = ['SALE', 'DAMAGE', 'EXPIRY'].includes(type)
    || (type === 'ADJUSTMENT' && Number(movement.quantity_change) < 0)

  if (!isConsumption) {
    if (!costing.source_layer_original_quantity) return '—'

    return (
      <div className="admin-costing-summary">
        <strong>
          {costing.source_layer_unit_cost === null
            ? 'Uncosted stock'
            : formatKes(costing.source_layer_unit_cost)}
        </strong>
        <small>
          Remaining: {quantity(costing.source_layer_remaining_quantity)}
        </small>
      </div>
    )
  }

  const statusLabels = {
    fully_costed: 'Fully costed',
    partially_costed: 'Partially costed',
    uncosted: 'Uncosted',
    incomplete: 'Allocation incomplete',
    missing: 'Cost allocation missing',
  }

  const hasKnownCost = Number(costing.valued_quantity) > 0
  const isFullyCosted = costing.allocation_status === 'fully_costed'
  const costLabel = type === 'SALE'
    ? (isFullyCosted ? 'COGS' : 'Known allocated COGS')
    : (isFullyCosted ? 'Write-off cost' : 'Known allocated write-off cost')

  const missingAllocationQuantity = Math.max(
    0,
    Number(costing.expected_quantity || 0) - Number(costing.allocated_quantity || 0),
  )

  return (
    <div className="admin-costing-summary">
      <strong>
        {statusLabels[costing.allocation_status] || 'Cost unavailable'}
      </strong>
      {hasKnownCost && (
        <small>
          {costLabel}: {formatKes(costing.known_total_cost)}
        </small>
      )}
      {Number(costing.uncosted_quantity) > 0 && (
        <small>
          Uncosted allocated quantity: {quantity(costing.uncosted_quantity)}
        </small>
      )}
      {missingAllocationQuantity > 0 && (
        <small>
          Missing allocation quantity: {quantity(missingAllocationQuantity)}
        </small>
      )}
      {costing.allocations?.length > 0 && (
        <details>
          <summary>FIFO allocations ({costing.allocations.length})</summary>
          <ul>
            {costing.allocations.map((allocation, index) => (
              <li key={`${allocation.cost_layer_id}-${index}`}>
                Layer #{allocation.cost_layer_id}: {quantity(allocation.quantity)}
                {' × '}
                {allocation.unit_cost === null
                  ? 'Uncosted'
                  : formatKes(allocation.unit_cost)}
                {' = '}
                {formatKes(allocation.total_cost)}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}

export default function AdminInventorySection() {
  const [items, setItems] = useState([])
  const [pagination, setPagination] = useState(null)
  const [search, setSearch] = useState('')
  const [stockStatus, setStockStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const [selectedVariant, setSelectedVariant] = useState(null)
  const [movementType, setMovementType] = useState('RECEIPT')
  const [movementQuantity, setMovementQuantity] = useState('')
  const [movementUnitCost, setMovementUnitCost] = useState('')
  const [reason, setReason] = useState('')
  const [savingMovement, setSavingMovement] = useState(false)

  const [thresholdValues, setThresholdValues] = useState({})
  const [savingThresholdId, setSavingThresholdId] = useState(null)

  const [historyVariantId, setHistoryVariantId] = useState('')
  const [movements, setMovements] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadInventory() {
      setLoading(true)
      setError('')

      try {
        const result = await getAdminInventory({
          search: search.trim(),
          stockStatus,
          page: 1,
          perPage: 100,
        })

        if (cancelled) return

        setItems(result.items)
        setPagination(result.pagination)
        setThresholdValues(current => {
          const next = { ...current }

          result.items.forEach(item => {
            if (next[item.variant_id] === undefined) {
              next[item.variant_id] = item.low_stock_threshold
            }
          })

          return next
        })
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message || 'Could not load inventory.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadInventory()

    return () => {
      cancelled = true
    }
  }, [search, stockStatus, refreshKey])

  useEffect(() => {
    let cancelled = false

    async function loadHistory() {
      if (!historyVariantId) {
        setMovements([])
        return
      }

      setHistoryLoading(true)

      try {
        const result = await getInventoryMovements({
          variantId: historyVariantId,
          page: 1,
          perPage: 20,
        })

        if (!cancelled) setMovements(result.items)
      } catch (historyError) {
        if (!cancelled) setActionError(historyError.message || 'Could not load movement history.')
      } finally {
        if (!cancelled) setHistoryLoading(false)
      }
    }

    loadHistory()

    return () => {
      cancelled = true
    }
  }, [historyVariantId, refreshKey])

  const totals = useMemo(() => {
    return items.reduce((result, item) => {
      const stock = Number(item.quantity_on_hand) || 0

      result.units += stock
      if (item.stock_status === 'low_stock') result.low += 1
      if (item.stock_status === 'out_of_stock') result.out += 1

      return result
    }, { units: 0, low: 0, out: 0 })
  }, [items])

  async function saveThreshold(item) {
    const value = thresholdValues[item.variant_id]

    if (value === '' || !Number.isFinite(Number(value)) || Number(value) < 0) {
      setActionError('Reorder threshold must be zero or a positive number.')
      return
    }

    setSavingThresholdId(item.variant_id)
    setActionError('')
    setSuccess('')

    try {
      await updateInventoryThreshold(item.variant_id, value)
      setSuccess(`Reorder threshold updated for ${item.product?.name || item.sku}.`)
      setRefreshKey(current => current + 1)
    } catch (saveError) {
      setActionError(saveError.message || 'Could not update the reorder threshold.')
    } finally {
      setSavingThresholdId(null)
    }
  }

  async function submitMovement(event) {
    event.preventDefault()

    if (!selectedVariant) return

    const parsedQuantity = Number(movementQuantity)

    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      setActionError('Enter a quantity greater than zero.')
      return
    }

    if (movementType === 'RECEIPT') {
      const parsedUnitCost = Number(movementUnitCost)

      if (
        movementUnitCost.trim() === '' ||
        !Number.isFinite(parsedUnitCost) ||
        parsedUnitCost < 0 ||
        !/^\d+(\.\d{1,2})?$/.test(movementUnitCost.trim())
      ) {
        setActionError('Enter a valid purchase cost per package, with up to 2 decimal places. Zero is allowed.')
        return
      }
    }

    if (!reason.trim()) {
      setActionError('A reason is required for every stock movement.')
      return
    }

    setSavingMovement(true)
    setActionError('')
    setSuccess('')

    try {
      await createInventoryMovement(selectedVariant.variant_id, {
        movement_type: movementType,
        quantity: movementQuantity,
        reason: reason.trim(),
        ...(movementType === 'RECEIPT'
          ? { unit_cost: movementUnitCost.trim() }
          : {}),
      })

      setSuccess(`${movementType} movement recorded successfully.`)
      setMovementQuantity('')
      setMovementUnitCost('')
      setReason('')
      setRefreshKey(current => current + 1)
    } catch (movementError) {
      setActionError(movementError.message || 'Could not record the stock movement.')
    } finally {
      setSavingMovement(false)
    }
  }

  function openMovement(item, type = 'RECEIPT') {
    setSelectedVariant(item)
    setMovementType(type)
    setMovementQuantity('')
    setMovementUnitCost('')
    setReason('')
    setActionError('')
    setSuccess('')
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">STOCK CONTROL</span>
          <h2>Stock & Inventory</h2>
          <p>Monitor stock by product variant, maintain reorder levels and record traceable stock movements.</p>
        </div>
        <div className="admin-heading-actions">
                    <button
            type="button"
            className="admin-secondary-button"
            onClick={() => setRefreshKey(current => current + 1)}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      <div className="admin-metrics">
        <Metric
          label="Total Stock Units"
          value={quantity(totals.units)}
          note="Across the currently loaded results"
          icon={Boxes}
        />
        <Metric
          label="Low Stock Variants"
          value={totals.low}
          note="At or below reorder threshold"
          icon={AlertTriangle}
        />
        <Metric
          label="Out of Stock Variants"
          value={totals.out}
          note="No available quantity"
          icon={Warehouse}
        />
        <Metric
          label="Inventory Records"
          value={pagination?.total ?? items.length}
          note="Variant-level stock records"
          icon={Activity}
        />
      </div>

      <section className="admin-panel">
        <div className="panel-heading">
          <div>
            <h3>Stock Overview</h3>
            <p>Inventory balances are tracked separately for each product variant.</p>
          </div>
        </div>

        <div className="admin-toolbar">
          <label className="admin-search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search product or SKU..."
              aria-label="Search inventory"
            />
          </label>

          <select
            className="admin-filter-button"
            value={stockStatus}
            onChange={event => setStockStatus(event.target.value)}
            aria-label="Filter stock status"
          >
            <option value="">All stock statuses</option>
            <option value="in_stock">In stock</option>
            <option value="low_stock">Low stock</option>
            <option value="out_of_stock">Out of stock</option>
          </select>
        </div>

        {error && <p className="admin-error" role="alert">{error}</p>}
        {actionError && <p className="admin-error" role="alert">{actionError}</p>}
        {success && <p className="admin-success" role="status">{success}</p>}

        <div className="admin-table-wrap">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Variant</th>
                <th>Current Stock</th>
                <th>Reorder Level</th>
                <th>Stock Status</th>
                <th>Operations</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="admin-table-empty">Loading inventory...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={7} className="admin-table-empty">No inventory records match these filters.</td></tr>
              ) : items.map(item => (
                <tr key={item.variant_id}>
                  <td>
                    <strong>{item.product?.name || 'Unknown product'}</strong>
                    <small className="admin-cell-subtitle">{item.category?.name || ''}</small>
                  </td>
                  <td>{item.sku}</td>
                  <td>{item.pack_size} {item.unit}</td>
                  <td>{quantity(item.quantity_on_hand)}</td>
                  <td>
                    <div className="admin-inline-edit">
                      <input
                        type="number"
                        min="0"
                        step="0.001"
                        value={thresholdValues[item.variant_id] ?? item.low_stock_threshold}
                        onChange={event => setThresholdValues(current => ({
                          ...current,
                          [item.variant_id]: event.target.value,
                        }))}
                        aria-label={`Reorder threshold for ${item.sku}`}
                      />
                      <button
                        type="button"
                        className="admin-table-action"
                        onClick={() => saveThreshold(item)}
                        disabled={savingThresholdId === item.variant_id}
                      >
                        {savingThresholdId === item.variant_id ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </td>
                  <td>
                    <span className={`admin-status ${
                      item.stock_status === 'in_stock'
                        ? 'status-active'
                        : 'status-inactive'
                    }`}>
                      {statusLabel(item.stock_status)}
                    </span>
                  </td>
                  <td>
                    <div className="admin-operation-list">
                      <button
                        type="button"
                        className="admin-table-action"
                        onClick={() => openMovement(item)}
                      >
                        <Truck size={15} /> Record movement
                      </button>
                      <button
                        type="button"
                        className="admin-table-action"
                        onClick={() => setHistoryVariantId(String(item.variant_id))}
                      >
                        <Clock3 size={15} /> History
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination && (
          <p className="admin-note">
            Showing {items.length} inventory records from {pagination.total} total.
            {pagination.total_pages > 1
              ? ' More records exist beyond the first 100; pagination will be added next.'
              : ''}
          </p>
        )}
      </section>

      {selectedVariant && (
        <section className="admin-panel">
          <div className="panel-heading">
            <div>
              <h3>Record Stock Movement</h3>
              <p>
                {selectedVariant.product?.name} — {selectedVariant.sku}
                {' '}({selectedVariant.pack_size} {selectedVariant.unit})
              </p>
            </div>
            <button
              type="button"
              className="admin-secondary-button"
              onClick={() => setSelectedVariant(null)}
            >
              Cancel
            </button>
          </div>

          <form className="admin-form-grid" onSubmit={submitMovement}>
            <label>
              Movement type
              <select
                value={movementType}
                onChange={event => setMovementType(event.target.value)}
                required
              >
                {MOVEMENT_TYPES.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </label>

            <label>
              Quantity
              <input
                type="number"
                min="0.001"
                step="0.001"
                value={movementQuantity}
                onChange={event => setMovementQuantity(event.target.value)}
                placeholder="Enter quantity"
                required
              />
            </label>

            {movementType === 'RECEIPT' && (
              <label>
                Purchase cost per package (KES)
                <input
                  type="number"
                  min="0"
                  max="9999999999.99"
                  step="0.01"
                  inputMode="decimal"
                  value={movementUnitCost}
                  onChange={event => setMovementUnitCost(event.target.value)}
                  placeholder="Enter supplier purchase cost"
                  required
                />
                <small className="admin-field-hint">
                  Record what you paid for each {selectedVariant.unit || 'unit'} of this SKU, not its selling price.
                </small>
              </label>
            )}

            <label className="admin-form-full">
              Reason
              <input
                type="text"
                maxLength={255}
                value={reason}
                onChange={event => setReason(event.target.value)}
                placeholder="Explain why this movement is being recorded"
                required
              />
            </label>

            <div className="admin-form-full">
              <p className="admin-note">
                Enter a positive quantity. The backend applies the correct stock direction for damage and expiry movements. Sales are recorded through POS or order fulfilment, not manually here.
              </p>
              <button
                type="submit"
                className="admin-primary-button"
                disabled={savingMovement}
              >
                {savingMovement ? 'Recording...' : 'Record Movement'}
              </button>
            </div>
          </form>
        </section>
      )}

      {historyVariantId && (
        <section className="admin-panel">
          <div className="panel-heading">
            <div>
              <h3>Stock Movement History</h3>
              <p>Recent movements for the selected variant</p>
            </div>
            <button
              type="button"
              className="admin-secondary-button"
              onClick={() => setHistoryVariantId('')}
            >
              Close
            </button>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Movement</th>
                  <th>Quantity Change</th>
                  <th>Costing</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {historyLoading ? (
                  <tr><td colSpan={6} className="admin-table-empty">Loading movement history...</td></tr>
                ) : movements.length === 0 ? (
                  <tr><td colSpan={6} className="admin-table-empty">No movements found for this variant.</td></tr>
                ) : movements.map(movement => (
                  <tr key={movement.id}>
                    <td>{movement.created_at ? new Date(movement.created_at).toLocaleString('en-KE') : '—'}</td>
                    <td>{movement.product_name || movement.sku}</td>
                    <td>{movement.movement_type}</td>
                    <td>{quantity(movement.quantity_change)}</td>
                    <td><MovementCosting movement={movement} /></td>
                    <td>{movement.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}
