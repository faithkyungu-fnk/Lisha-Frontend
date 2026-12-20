import { useCallback, useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  UserCog,
  UserPlus,
  X,
} from 'lucide-react'
import {
  createAdminStaff,
  getAdminStaff,
  updateAdminStaff,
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

function AccountStatus({ active }) {
  return (
    <span className={`admin-status ${active ? 'status-active' : 'status-inactive'}`}>
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

function emptyForm() {
  return {
    full_name: '',
    email: '',
    phone: '',
    password: '',
    is_active: true,
  }
}

function StaffForm({ staff, saving, onClose, onSubmit }) {
  const [form, setForm] = useState(() => staff ? {
    full_name: staff.full_name || '',
    email: staff.email || '',
    phone: staff.phone || '',
    password: '',
    is_active: staff.is_active !== false,
  } : emptyForm())

  const [error, setError] = useState('')

  function updateField(event) {
    const { name, value, type, checked } = event.target
    setForm(current => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const fullName = form.full_name.trim()
    const email = form.email.trim().toLowerCase()
    const phone = form.phone.trim()
    const password = form.password

    if (!fullName) {
      setError('Full name is required.')
      return
    }

    if (!email && !phone) {
      setError('A staff member must have an email address or phone number.')
      return
    }

    if (!staff && password.length < 12) {
      setError('Password must be at least 12 characters.')
      return
    }

    if (password && password.length < 12) {
      setError('Password must be at least 12 characters.')
      return
    }

    const payload = {
      full_name: fullName,
      email: email || null,
      phone: phone || null,
    }

    if (password) payload.password = password
    if (staff) payload.is_active = form.is_active

    try {
      await onSubmit(payload)
    } catch (submitError) {
      setError(submitError.message || 'Could not save the staff account.')
    }
  }

  return (
    <div
      className="admin-training-overlay"
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget && !saving) onClose()
      }}
    >
      <section
        className="admin-training-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-staff-form-title"
      >
        <div className="admin-training-dialog-heading">
          <div>
            <span className="admin-eyebrow">STAFF ACCOUNTS</span>
            <h3 id="admin-staff-form-title">
              {staff ? 'Edit staff account' : 'Create staff account'}
            </h3>
            <p>
              {staff
                ? 'Update staff details, access status or set a new password.'
                : 'Staff accounts can use the staff portal for POS, orders and collections.'}
            </p>
          </div>
          <button
            type="button"
            className="admin-icon-button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close staff form"
          >
            <X size={18} />
          </button>
        </div>

        <form className="admin-training-form" onSubmit={handleSubmit}>
          {error && <p className="admin-error" role="alert">{error}</p>}

          <label>
            Full name
            <input
              name="full_name"
              value={form.full_name}
              onChange={updateField}
              placeholder="e.g. Jane Wanjiku"
              maxLength={150}
              required
            />
          </label>

          <div className="admin-training-form-row">
            <label>
              Email address
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={updateField}
                placeholder="staff@lisha.co.ke"
              />
            </label>

            <label>
              Phone number
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={updateField}
                placeholder="07XX XXX XXX"
              />
            </label>
          </div>

          <label>
            {staff ? 'New password (optional)' : 'Password'}
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              autoComplete="new-password"
              placeholder="At least 12 characters"
              required={!staff}
            />
            <span className="admin-training-field-hint">
              {staff
                ? 'Leave blank to keep the current password.'
                : 'Share this password with the staff member. They can change it later.'}
            </span>
          </label>

          {staff && (
            <label>
              <span>Account status</span>
              <select
                name="is_active"
                value={form.is_active ? 'true' : 'false'}
                onChange={event => setForm(current => ({
                  ...current,
                  is_active: event.target.value === 'true',
                }))}
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
              <span className="admin-training-field-hint">
                Inactive staff members cannot sign in to the staff portal.
              </span>
            </label>
          )}

          <div className="admin-training-form-actions">
            <button
              type="button"
              className="admin-secondary-button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="admin-primary-button"
              disabled={saving}
            >
              {saving ? 'Saving...' : staff ? 'Save changes' : 'Create staff account'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default function AdminStaffSection() {
  const [staff, setStaff] = useState([])
  const [pagination, setPagination] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [formStaff, setFormStaff] = useState(null)
  const [saving, setSaving] = useState(false)

  const loadStaff = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const result = await getAdminStaff({
        search: search.trim(),
        page,
        perPage: 20,
      })

      setStaff(result.items)
      setPagination(result.pagination)
    } catch (loadError) {
      setError(loadError.message || 'Could not load staff accounts.')
    } finally {
      setLoading(false)
    }
  }, [search, page])

  // Refresh reuses any in-flight GET for the current filters so a rapid
  // refresh click does not start a second duplicate request.
  const handleRefresh = useCallback(() => {
    return getMemoizedGetCall('/admin/staff', {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    })().then(response => {
      const items = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : []

      const pagination = response?.pagination || null

      setStaff(items)
      setPagination(pagination)
      setError('')
      setLoading(false)
    }).catch(loadError => {
      setError(loadError.message || 'Could not load staff accounts.')
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(loadStaff, search ? 300 : 0)
    return () => window.clearTimeout(timer)
  }, [loadStaff, refreshKey, search])

  function openCreateForm() {
    setFormStaff(null)
    setFormOpen(true)
    setNotice('')
  }

  function openEditForm(member) {
    setFormStaff(member)
    setFormOpen(true)
    setNotice('')
  }

  async function handleSave(payload) {
    setSaving(true)

    try {
      if (formStaff) {
        await updateAdminStaff(formStaff.id, payload)
        setNotice('Staff account updated.')
      } else {
        await createAdminStaff(payload)
        setNotice('Staff account created.')
      }

      setFormOpen(false)
      setFormStaff(null)
      setRefreshKey(value => value + 1)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">TEAM ACCESS</span>
          <h2>Staff Management</h2>
          <p>
            Create staff accounts and control who can access the staff portal.
          </p>
        </div>

        <div className="admin-heading-actions">
          <button
            type="button"
            className="admin-secondary-button"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button
            type="button"
            className="admin-primary-button"
            onClick={openCreateForm}
          >
            <Plus size={16} />
            Add staff
          </button>
        </div>
      </div>

      <div className="admin-metrics">
        <article className="admin-metric">
          <div className="metric-top">
            <span>Staff accounts</span>
            <span className="metric-icon"><UserCog size={18} /></span>
          </div>
          <strong>{pagination?.total ?? '—'}</strong>
          <small>Accounts matching the current search</small>
        </article>

        <article className="admin-metric">
          <div className="metric-top">
            <span>Active staff</span>
            <span className="metric-icon"><UserPlus size={18} /></span>
          </div>
          <strong>{staff.filter(member => member.is_active).length}</strong>
          <small>Active accounts on this page</small>
        </article>
      </div>

      <section className="admin-panel">
        <div className="panel-heading">
          <div>
            <h3>Staff directory</h3>
            <p>Search staff accounts, update details and manage access.</p>
          </div>
        </div>

        <div className="admin-toolbar admin-customer-toolbar">
          <label className="admin-search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={event => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search name, phone or email..."
              aria-label="Search staff accounts"
            />
          </label>
        </div>

        {error && <p className="admin-error" role="alert">{error}</p>}
        {notice && <p className="admin-success" role="status">{notice}</p>}

        <div className="admin-table-wrap">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Staff member</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Created</th>
                <th>Account status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="admin-table-empty">
                    Loading staff accounts...
                  </td>
                </tr>
              ) : staff.length ? (
                staff.map(member => (
                  <tr key={member.id}>
                    <td><strong>{member.full_name}</strong></td>
                    <td>{member.email || '—'}</td>
                    <td>{member.phone || '—'}</td>
                    <td>{formatDate(member.created_at)}</td>
                    <td><AccountStatus active={member.is_active} /></td>
                    <td>
                      <button
                        type="button"
                        className="admin-table-action"
                        onClick={() => openEditForm(member)}
                        aria-label={`Edit ${member.full_name}`}
                        title="Edit staff account"
                      >
                        <Edit3 size={15} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="admin-table-empty">
                    No staff accounts match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {pagination && pagination.total_pages > 0 && (
          <div className="admin-pagination">
            <span>
              Showing {staff.length} of {pagination.total} staff accounts
            </span>

            <div>
              <button
                type="button"
                className="admin-filter-button"
                disabled={loading || page <= 1}
                onClick={() => setPage(current => current - 1)}
                aria-label="Previous staff page"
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
                aria-label="Next staff page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {formOpen && (
        <StaffForm
          staff={formStaff}
          saving={saving}
          onClose={() => {
            if (!saving) {
              setFormOpen(false)
              setFormStaff(null)
            }
          }}
          onSubmit={handleSave}
        />
      )}
    </>
  )
}
