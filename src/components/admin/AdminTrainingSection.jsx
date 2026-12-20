import { useCallback, useEffect, useState } from 'react'
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ExternalLink,
  FileText,
  Plus,
  RefreshCw,
  Search,
  Video,
  X,
} from 'lucide-react'
import {
  createTrainingResource,
  getAdminTrainingResource,
  getAdminTrainingResources,
  updateTrainingResource,
  updateTrainingResourceStatus,
} from '../../services/trainingService'

const CATEGORIES = [
  'Crop Production',
  'Poultry Management',
  'Livestock Management',
  'Soil Health & Crop Protection',
  'Farm Planning & Records',
  'Practical Farm Demonstrations',
]

const CONTENT_TYPES = ['ARTICLE', 'VIDEO', 'PDF', 'LINK']
const STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED']

const EMPTY_FORM = {
  title: '',
  category: CATEGORIES[0],
  content_type: 'ARTICLE',
  summary: '',
  content: '',
  resource_url: '',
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
  return String(value || '')
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/\b\w/g, character => character.toUpperCase())
}

function StatusBadge({ status }) {
  return (
    <span className={`admin-status admin-training-status status-${status?.toLowerCase()}`}>
      {humanize(status)}
    </span>
  )
}

function TypeIcon({ type }) {
  if (type === 'VIDEO') return <Video size={16} />
  if (type === 'PDF') return <FileText size={16} />
  if (type === 'LINK') return <ExternalLink size={16} />
  return <BookOpen size={16} />
}

function ResourceForm({ resource, saving, onClose, onSubmit }) {
  const [form, setForm] = useState(() => resource ? {
    title: resource.title || '',
    category: resource.category || CATEGORIES[0],
    content_type: resource.content_type || 'ARTICLE',
    summary: resource.summary || '',
    content: resource.content || '',
    resource_url: resource.resource_url || '',
  } : { ...EMPTY_FORM })

  const [error, setError] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setForm(current => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const payload = {
      title: form.title.trim(),
      category: form.category,
      content_type: form.content_type,
      summary: form.summary.trim(),
      content: form.content_type === 'ARTICLE'
        ? form.content.trim()
        : null,
      resource_url: form.content_type === 'ARTICLE'
        ? null
        : form.resource_url.trim(),
    }

    if (!payload.title || !payload.summary) {
      setError('Enter a title and summary.')
      return
    }

    if (payload.content_type === 'ARTICLE' && !payload.content) {
      setError('Article content is required.')
      return
    }

    if (payload.content_type !== 'ARTICLE' && !payload.resource_url) {
      setError('A resource URL is required for this content type.')
      return
    }

    try {
      await onSubmit(payload)
    } catch (submitError) {
      setError(submitError.message || 'Could not save the training resource.')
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
        aria-labelledby="admin-training-form-title"
      >
        <div className="admin-training-dialog-heading">
          <div>
            <span className="admin-eyebrow">FARMER EDUCATION</span>
            <h3 id="admin-training-form-title">
              {resource ? 'Edit learning resource' : 'Add learning resource'}
            </h3>
            <p>
              {resource
                ? 'Update the resource information. Publication status is managed separately.'
                : 'New resources are saved as drafts and are not visible to the public.'}
            </p>
          </div>
          <button
            type="button"
            className="admin-icon-button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close resource form"
          >
            <X size={20} />
          </button>
        </div>

        <form className="admin-training-form" onSubmit={handleSubmit}>
          <label>
            Resource title
            <input
              name="title"
              value={form.title}
              onChange={updateField}
              maxLength={180}
              required
              placeholder="e.g. Getting started with poultry brooding"
            />
          </label>

          <div className="admin-training-form-row">
            <label>
              Category
              <select
                name="category"
                value={form.category}
                onChange={updateField}
                required
              >
                {CATEGORIES.map(category => (
                  <option value={category} key={category}>{category}</option>
                ))}
              </select>
            </label>

            <label>
              Content type
              <select
                name="content_type"
                value={form.content_type}
                onChange={updateField}
                required
              >
                {CONTENT_TYPES.map(type => (
                  <option value={type} key={type}>{humanize(type)}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Short summary
            <textarea
              name="summary"
              value={form.summary}
              onChange={updateField}
              rows={3}
              maxLength={500}
              required
              placeholder="Explain what farmers will learn from this resource."
            />
            <span className="admin-training-field-hint">
              {form.summary.length}/500 characters
            </span>
          </label>

          {form.content_type === 'ARTICLE' ? (
            <label>
              Article content
              <textarea
                name="content"
                value={form.content}
                onChange={updateField}
                rows={10}
                maxLength={50000}
                required
                placeholder="Write the article content here. Plain text is supported."
              />
              <span className="admin-training-field-hint">
                {form.content.length}/50,000 characters
              </span>
            </label>
          ) : (
            <label>
              Resource URL
              <input
                name="resource_url"
                type="url"
                value={form.resource_url}
                onChange={updateField}
                maxLength={1000}
                required
                placeholder="https://..."
              />
              <span className="admin-training-field-hint">
                Use a publicly accessible HTTPS or HTTP URL. File uploads are not supported.
              </span>
            </label>
          )}

          {error && <p className="admin-error" role="alert">{error}</p>}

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
              {saving ? 'Saving...' : resource ? 'Save changes' : 'Create draft'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default function AdminTrainingSection() {
  const [resources, setResources] = useState([])
  const [pagination, setPagination] = useState(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [contentType, setContentType] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formResource, setFormResource] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [actionId, setActionId] = useState(null)

  const loadResources = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const result = await getAdminTrainingResources({
        search: search.trim(),
        category,
        contentType,
        status,
        page,
        perPage: 20,
      })

      setResources(result.items)
      setPagination(result.pagination)
    } catch (loadError) {
      setError(loadError.message || 'Could not load training resources.')
    } finally {
      setLoading(false)
    }
  }, [search, category, contentType, status, page])

  useEffect(() => {
    const timer = window.setTimeout(loadResources, search ? 300 : 0)
    return () => window.clearTimeout(timer)
  }, [loadResources, refreshKey, search])

  function changeFilter(setter, value) {
    setter(value)
    setPage(1)
    setNotice('')
  }

  async function openCreateForm() {
    setFormResource(null)
    setFormOpen(true)
  }

  async function openEditForm(resourceId) {
    setError('')
    setNotice('')

    try {
      const resource = await getAdminTrainingResource(resourceId)
      setFormResource(resource)
      setFormOpen(true)
    } catch (loadError) {
      setError(loadError.message || 'Could not load this resource.')
    }
  }

  async function handleSave(payload) {
    setSaving(true)

    try {
      if (formResource) {
        await updateTrainingResource(formResource.id, payload)
        setNotice('Training resource updated.')
      } else {
        await createTrainingResource(payload)
        setNotice('Training resource created as a draft.')
      }

      setFormOpen(false)
      setFormResource(null)
      setRefreshKey(value => value + 1)
    } finally {
      setSaving(false)
    }
  }

  async function handleStatusChange(resource, nextStatus) {
    const action = nextStatus === 'ARCHIVED'
      ? 'archive'
      : nextStatus === 'PUBLISHED'
        ? 'publish'
        : nextStatus === 'DRAFT' && resource.status === 'ARCHIVED'
          ? 'restore'
          : 'unpublish'

    if (
      nextStatus === 'ARCHIVED' &&
      !window.confirm(`Archive "${resource.title}"? It will no longer appear in the public catalogue.`)
    ) {
      return
    }

    setActionId(resource.id)
    setError('')
    setNotice('')

    try {
      await updateTrainingResourceStatus(resource.id, nextStatus)
      const messages = {
        archive: 'Resource archived.',
        publish: 'Resource published.',
        restore: 'Resource restored to draft.',
        unpublish: 'Resource unpublished and saved as a draft.',
      }
      setNotice(messages[action])
      setRefreshKey(value => value + 1)
    } catch (actionError) {
      setError(actionError.message || 'Could not update the resource status.')
    } finally {
      setActionId(null)
    }
  }

  function statusActions(resource) {
    if (resource.status === 'DRAFT') {
      return (
        <>
          <button
            type="button"
            className="admin-training-action"
            onClick={() => handleStatusChange(resource, 'PUBLISHED')}
            disabled={actionId === resource.id}
          >
            Publish
          </button>
          <button
            type="button"
            className="admin-training-action admin-training-action-muted"
            onClick={() => handleStatusChange(resource, 'ARCHIVED')}
            disabled={actionId === resource.id}
          >
            Archive
          </button>
        </>
      )
    }

    if (resource.status === 'PUBLISHED') {
      return (
        <>
          <button
            type="button"
            className="admin-training-action"
            onClick={() => handleStatusChange(resource, 'DRAFT')}
            disabled={actionId === resource.id}
          >
            Unpublish
          </button>
          <button
            type="button"
            className="admin-training-action admin-training-action-muted"
            onClick={() => handleStatusChange(resource, 'ARCHIVED')}
            disabled={actionId === resource.id}
          >
            Archive
          </button>
        </>
      )
    }

    return (
      <button
        type="button"
        className="admin-training-action"
        onClick={() => handleStatusChange(resource, 'DRAFT')}
        disabled={actionId === resource.id}
      >
        Restore
      </button>
    )
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">FARMER EDUCATION</span>
          <h2>Farmer Training &amp; Learning</h2>
          <p>
            Create and manage articles, videos, PDFs and external learning resources.
          </p>
        </div>
        <button
          type="button"
          className="admin-primary-button"
          onClick={openCreateForm}
        >
          <Plus size={16} />
          Add resource
        </button>
      </div>

      <section className="admin-panel admin-training-library">
        <div className="admin-training-library-heading">
          <div>
            <h3>Learning resource library</h3>
            <p>Only published resources are visible on the public training page.</p>
          </div>
          <button
            type="button"
            className="admin-filter-button"
            onClick={() => setRefreshKey(value => value + 1)}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="admin-toolbar admin-training-toolbar">
          <div className="admin-search">
            <Search size={17} />
            <input
              value={search}
              onChange={event => changeFilter(setSearch, event.target.value)}
              placeholder="Search title, summary or article content..."
              aria-label="Search training resources"
            />
          </div>

          <select
            className="admin-training-filter"
            value={category}
            onChange={event => changeFilter(setCategory, event.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {CATEGORIES.map(item => (
              <option value={item} key={item}>{item}</option>
            ))}
          </select>

          <select
            className="admin-training-filter"
            value={contentType}
            onChange={event => changeFilter(setContentType, event.target.value)}
            aria-label="Filter by content type"
          >
            <option value="">All content types</option>
            {CONTENT_TYPES.map(item => (
              <option value={item} key={item}>{humanize(item)}</option>
            ))}
          </select>

          <select
            className="admin-training-filter"
            value={status}
            onChange={event => changeFilter(setStatus, event.target.value)}
            aria-label="Filter by publication status"
          >
            <option value="">All statuses</option>
            {STATUSES.map(item => (
              <option value={item} key={item}>{humanize(item)}</option>
            ))}
          </select>
        </div>

        {error && <p className="admin-error admin-training-message" role="alert">{error}</p>}
        {notice && <p className="admin-success admin-training-message" role="status">{notice}</p>}

        <div className="admin-table-wrap">
          <table className="admin-data-table admin-training-table">
            <thead>
              <tr>
                <th>Resource</th>
                <th>Category</th>
                <th>Type</th>
                <th>Created by</th>
                <th>Last updated</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="admin-table-empty">
                    Loading training resources...
                  </td>
                </tr>
              ) : resources.length === 0 ? (
                <tr>
                  <td colSpan={7} className="admin-table-empty">
                    No training resources match these filters.
                  </td>
                </tr>
              ) : resources.map(resource => (
                <tr key={resource.id}>
                  <td className="admin-training-resource-title">
                    <strong>{resource.title}</strong>
                    <span>{resource.summary}</span>
                  </td>
                  <td>{resource.category}</td>
                  <td>
                    <span className="admin-training-type">
                      <TypeIcon type={resource.content_type} />
                      {humanize(resource.content_type)}
                    </span>
                  </td>
                  <td>{resource.created_by_name || '—'}</td>
                  <td>{formatDate(resource.updated_at)}</td>
                  <td><StatusBadge status={resource.status} /></td>
                  <td>
                    <div className="admin-training-row-actions">
                      <button
                        type="button"
                        className="admin-training-icon-action"
                        onClick={() => openEditForm(resource.id)}
                        aria-label={`Edit ${resource.title}`}
                        title="Edit resource"
                      >
                        <Edit3 size={15} />
                      </button>
                      {statusActions(resource)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination && pagination.total_pages > 1 && (
          <div className="admin-pagination">
            <span>
              {pagination.total} resources · Page {pagination.page} of {pagination.total_pages}
            </span>
            <div>
              <button
                type="button"
                className="admin-filter-button"
                disabled={page <= 1 || loading}
                onClick={() => setPage(current => current - 1)}
                aria-label="Previous resource page"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="admin-filter-button"
                disabled={page >= pagination.total_pages || loading}
                onClick={() => setPage(current => current + 1)}
                aria-label="Next resource page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {!loading && pagination && pagination.total_pages <= 1 && (
          <p className="admin-training-total">
            {pagination.total} {pagination.total === 1 ? 'resource' : 'resources'}
          </p>
        )}
      </section>

      {formOpen && (
        <ResourceForm
          resource={formResource}
          saving={saving}
          onClose={() => {
            if (!saving) {
              setFormOpen(false)
              setFormResource(null)
            }
          }}
          onSubmit={handleSave}
        />
      )}
    </>
  )
}
