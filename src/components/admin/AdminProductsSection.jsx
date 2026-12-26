import AddProductForm from './AddProductForm'
import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  Boxes,
  Check,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  X,
  Pencil,
} from 'lucide-react'
import {
  createAdminCategory,
  getAdminCategories,
  getAdminProducts,
  updateAdminCategory,
  updateAdminProductStatus,
} from '../../services/adminService'
import { getMemoizedGetCall } from '../../services/apiClient'

function formatMoney(value, currency = 'KES') {
  const amount = Number(value)

  if (!Number.isFinite(amount)) return '—'

  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}

function ProductMetric({ label, value, note, icon: Icon }) {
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

const emptyCategoryForm = {
  name: '',
  slug: '',
  description: '',
}

export default function AdminProductsSection() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [adding, setAdding] = useState(false)
  const [pagination, setPagination] = useState(null)
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [refreshKey] = useState(0)

  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm)
  const [editingCategory, setEditingCategory] = useState(null)
  const [categoryFormOpen, setCategoryFormOpen] = useState(false)
  const [categorySaving, setCategorySaving] = useState(false)
  const [categoryActionId, setCategoryActionId] = useState(null)
  const [categoryError, setCategoryError] = useState('')
  const [categorySuccess, setCategorySuccess] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadCatalogue() {
      setLoading(true)
      setError('')

      try {
        const [productResult, categoryResult] = await Promise.all([
          getAdminProducts({
            search: search.trim(),
            categoryId,
            isActive: status,
            page: 1,
            perPage: 100,
          }),
          getAdminCategories(),
        ])

        if (cancelled) return

        setProducts(productResult.items)
        setPagination(productResult.pagination)
        setCategories(categoryResult)
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message || 'Could not load the product catalogue.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadCatalogue()

    return () => {
      cancelled = true
    }
  }, [search, categoryId, status, refreshKey])

  // Refresh reuses any in-flight GET for the current filters so a rapid
  // refresh click does not start a second duplicate request.
  const handleRefresh = useCallback(() => {
    return getMemoizedGetCall('/admin/products', {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    })().then(response => {
      const items = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : []

      const pagination = response?.pagination || null

      setProducts(items)
      setPagination(pagination)
      setError('')
      setLoading(false)
    }).catch(loadError => {
      setError(loadError.message || 'Could not load the product catalogue.')
      setLoading(false)
    })
  }, [])

  async function handleStatusChange(product) {
    const nextStatus = !product.is_active
    setUpdatingId(product.id)
    setActionError('')

    try {
      await updateAdminProductStatus(product.id, nextStatus)
      setProducts(current => current.map(item => (
        item.id === product.id
          ? { ...item, is_active: nextStatus }
          : item
      )))
    } catch (updateError) {
      setActionError(updateError.message || 'Could not update product status.')
    } finally {
      setUpdatingId(null)
    }
  }

  function openCreateCategory() {
    setEditingCategory(null)
    setCategoryForm(emptyCategoryForm)
    setCategoryError('')
    setCategorySuccess('')
    setCategoryFormOpen(true)
  }

  function openEditCategory(category) {
    setEditingCategory(category)
    setCategoryForm({
      name: category.name || '',
      slug: category.slug || '',
      description: category.description || '',
    })
    setCategoryError('')
    setCategorySuccess('')
    setCategoryFormOpen(true)
  }

  function closeCategoryForm() {
    if (categorySaving) return

    setCategoryFormOpen(false)
    setEditingCategory(null)
    setCategoryForm(emptyCategoryForm)
    setCategoryError('')
  }

  async function handleCategorySubmit(event) {
    event.preventDefault()
    setCategoryError('')
    setCategorySuccess('')

    const payload = {
      name: categoryForm.name.trim(),
      description: categoryForm.description.trim() || null,
    }

    const normalizedSlug = categoryForm.slug.trim().toLowerCase()

    if (normalizedSlug) {
      payload.slug = normalizedSlug
    }

    if (!payload.name) {
      setCategoryError('Category name is required.')
      return
    }

    if (payload.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(payload.slug)) {
      setCategoryError('Slug must use lowercase letters, numbers and hyphens.')
      return
    }

    setCategorySaving(true)

    try {
      if (editingCategory) {
        const updated = await updateAdminCategory(editingCategory.id, payload)

        setCategories(current => current.map(category => (
          category.id === editingCategory.id
            ? { ...category, ...updated }
            : category
        )))
        setCategorySuccess('Category updated successfully.')
      } else {
        const created = await createAdminCategory(payload)

        setCategories(current => (
          [...current, created].sort((a, b) => a.name.localeCompare(b.name))
        ))
        setCategorySuccess('Category created successfully.')
      }

      setCategoryFormOpen(false)
      setEditingCategory(null)
      setCategoryForm(emptyCategoryForm)
    } catch (saveError) {
      setCategoryError(saveError.message || 'Could not save the category.')
    } finally {
      setCategorySaving(false)
    }
  }

  async function handleCategoryStatusChange(category) {
    const nextStatus = !category.is_active
    const action = nextStatus ? 'activate' : 'deactivate'

    if (!window.confirm(
      `Are you sure you want to ${action} "${category.name}"?`
    )) {
      return
    }

    setCategoryActionId(category.id)
    setCategoryError('')
    setCategorySuccess('')

    try {
      const updated = await updateAdminCategory(category.id, {
        is_active: nextStatus,
      })

      setCategories(current => current.map(item => (
        item.id === category.id
          ? { ...item, ...updated }
          : item
      )))
      setCategorySuccess(
        `${category.name} has been ${nextStatus ? 'activated' : 'deactivated'}.`
      )
    } catch (updateError) {
      setCategoryError(
        updateError.message || 'Could not update category status.'
      )
    } finally {
      setCategoryActionId(null)
    }
  }

  const activeCount = products.filter(product => product.is_active).length
  const inactiveCount = products.length - activeCount
  const totalProducts = pagination?.total ?? products.length
  const activeCategoryCount = categories.filter(category => category.is_active).length
  const inactiveCategoryCount = categories.length - activeCategoryCount

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">CATALOGUE MANAGEMENT</span>
          <h2>Products</h2>
          <p>Manage the products, categories, variants and availability offered by Lisha Agrovita Agrovet.</p>
        </div>
        <div className="admin-heading-actions">
          <button
            type="button"
            className="admin-secondary-button"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw size={16} /> Refresh
          </button>
          <button type="button" className="admin-primary-button" onClick={() => setAdding(true)}>
            <Plus size={16} /> Add product
          </button>
        </div>
      </div>

      {adding && (
        <AddProductForm
          categories={categories}
          onCancel={() => setAdding(false)}
          onCreated={() => { setAdding(false); handleRefresh() }}
        />
      )}

      <div className="admin-metrics">
        <ProductMetric
          label="Total Products"
          value={totalProducts}
          note="Products in the catalogue"
          icon={Package}
        />
        <ProductMetric
          label="Categories"
          value={categories.length}
          note={`${activeCategoryCount} active · ${inactiveCategoryCount} inactive`}
          icon={Boxes}
        />
        <ProductMetric
          label="Active Products"
          value={activeCount}
          note="In the current result set"
          icon={ShieldCheck}
        />
        <ProductMetric
          label="Inactive Products"
          value={inactiveCount}
          note="In the current result set"
          icon={AlertCircle}
        />
      </div>

      <section className="admin-panel">
        <div className="panel-heading">
          <div>
            <h3>Product Catalogue</h3>
            <p>Product information, selling prices, variants and availability</p>
          </div>
        </div>

        <div className="admin-toolbar">
          <label className="admin-search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search products or SKUs..."
              aria-label="Search products or SKUs"
            />
          </label>

          <select
            className="admin-filter-button"
            value={categoryId}
            onChange={event => setCategoryId(event.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.filter(category => category.is_active).map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            className="admin-filter-button"
            value={status}
            onChange={event => setStatus(event.target.value)}
            aria-label="Filter by product status"
          >
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        {error && <p className="admin-error" role="alert">{error}</p>}
        {actionError && <p className="admin-error" role="alert">{actionError}</p>}

        <div className="admin-table-wrap">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Variant / Pack Size</th>
                <th>Selling Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="admin-table-empty">Loading products...</td></tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="admin-table-empty">
                    No products match the current filters.
                  </td>
                </tr>
              ) : products.flatMap(product => {
                const variants = product.variants?.length ? product.variants : [null]

                return variants.map(variant => (
                  <tr key={`${product.id}-${variant?.id ?? 'no-variant'}`}>
                    <td>
                      <strong>{product.name}</strong>
                      {product.brand && <small className="admin-cell-subtitle">{product.brand}</small>}
                    </td>
                    <td>{variant?.sku || '—'}</td>
                    <td>{product.category?.name || '—'}</td>
                    <td>
                      {variant ? `${variant.pack_size} ${variant.unit}` : 'No variants'}
                    </td>
                    <td>
                      {variant
                        ? formatMoney(variant.selling_price, variant.currency)
                        : '—'}
                    </td>
                    <td>{variant?.inventory?.quantity_on_hand ?? '—'}</td>
                    <td>
                      <span className={`admin-status ${product.is_active ? 'status-active' : 'status-inactive'}`}>
                        {product.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-table-action"
                        onClick={() => handleStatusChange(product)}
                        disabled={updatingId === product.id}
                        aria-label={`${product.is_active ? 'Deactivate' : 'Activate'} ${product.name}`}
                      >
                        {product.is_active
                          ? <ToggleRight size={18} />
                          : <ToggleLeft size={18} />}
                        {updatingId === product.id
                          ? 'Saving...'
                          : product.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))
              })}
            </tbody>
          </table>
        </div>

        {pagination && (
          <p className="admin-note">
            Showing {products.length} products from {pagination.total} total.
            {pagination.total_pages > 1
              ? ' More products exist beyond the first 100 results; pagination will be added next.'
              : ''}
          </p>
        )}
      </section>

      <section className="admin-panel">
        <div className="panel-heading">
          <div>
            <h3>Product Categories</h3>
            <p>Create, edit and control category availability.</p>
          </div>
          <button
            type="button"
            className="admin-primary-button"
            onClick={openCreateCategory}
          >
            <Plus size={16} /> Add Category
          </button>
        </div>

        {categoryError && <p className="admin-error" role="alert">{categoryError}</p>}
        {categorySuccess && <p className="admin-success" role="status">{categorySuccess}</p>}

        {categoryFormOpen && (
          <form className="admin-category-form" onSubmit={handleCategorySubmit}>
            <div className="admin-category-form-heading">
              <h4>{editingCategory ? 'Edit Category' : 'Create Category'}</h4>
              <button
                type="button"
                className="admin-icon-button"
                onClick={closeCategoryForm}
                disabled={categorySaving}
                aria-label="Close category form"
              >
                <X size={18} />
              </button>
            </div>

            <div className="admin-form-grid">
              <label className="admin-form-field">
                <span>Category name *</span>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={event => setCategoryForm(current => ({
                    ...current,
                    name: event.target.value,
                  }))}
                  maxLength={100}
                  required
                  placeholder="e.g. Poultry Feed"
                />
              </label>

              <label className="admin-form-field">
                <span>Slug</span>
                <input
                  type="text"
                  value={categoryForm.slug}
                  onChange={event => setCategoryForm(current => ({
                    ...current,
                    slug: event.target.value,
                  }))}
                  maxLength={120}
                  placeholder="e.g. poultry-feed"
                />
              </label>

              <label className="admin-form-field admin-category-description">
                <span>Description</span>
                <textarea
                  value={categoryForm.description}
                  onChange={event => setCategoryForm(current => ({
                    ...current,
                    description: event.target.value,
                  }))}
                  maxLength={10000}
                  rows={3}
                  placeholder="Describe the products in this category..."
                />
              </label>
            </div>

            {categoryError && <p className="admin-error" role="alert">{categoryError}</p>}

            <div className="admin-form-actions">
              <button
                type="button"
                className="admin-secondary-button"
                onClick={closeCategoryForm}
                disabled={categorySaving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="admin-primary-button"
                disabled={categorySaving}
              >
                <Check size={16} />
                {categorySaving
                  ? 'Saving...'
                  : editingCategory ? 'Save Changes' : 'Create Category'}
              </button>
            </div>
          </form>
        )}

        {categories.length === 0 ? (
          <p className="admin-table-empty">No categories returned by the API.</p>
        ) : (
          <div className="admin-category-grid">
            {categories.map(category => (
              <article
                className={`admin-category-card ${!category.is_active ? 'category-inactive' : ''}`}
                key={category.id}
              >
                <span><Package size={18} /></span>
                <div className="admin-category-details">
                  <strong>{category.name}</strong>
                  <p>{category.description || category.slug}</p>
                  <span className={`admin-status ${category.is_active ? 'status-active' : 'status-inactive'}`}>
                    {category.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <div className="admin-category-actions">
                    <button
                      type="button"
                      className="admin-table-action"
                      onClick={() => openEditCategory(category)}
                      disabled={categorySaving || categoryActionId === category.id}
                    >
                      <Pencil size={15} /> Edit
                    </button>
                    <button
                      type="button"
                      className="admin-table-action"
                      onClick={() => handleCategoryStatusChange(category)}
                      disabled={categoryActionId === category.id || categorySaving}
                    >
                      {category.is_active
                        ? <ToggleRight size={17} />
                        : <ToggleLeft size={17} />}
                      {categoryActionId === category.id
                        ? 'Saving...'
                        : category.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
