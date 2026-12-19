import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  LoaderCircle,
  RefreshCw,
  Search,
  Stethoscope,
  UserRound,
  X,
} from 'lucide-react'
import {
  getStaffBookings,
  getStaffBooking,
  getStaffDirectory,
  scheduleBooking,
  updateBookingNotes,
  updateBookingStatus,
} from '../../services/veterinaryService'
import './VeterinaryManagementSection.css'

const STATUS_LABELS = {
  REQUESTED: 'Requested',
  CONFIRMED: 'Confirmed',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  REJECTED: 'Rejected',
}

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  ...Object.entries(STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
]

const NEXT_ACTIONS = {
  REQUESTED: [
    { status: 'REJECTED', label: 'Reject', variant: 'danger' },
    { status: 'CANCELLED', label: 'Cancel', variant: 'secondary' },
  ],
  CONFIRMED: [
    { status: 'IN_PROGRESS', label: 'Start appointment', variant: 'primary' },
    { status: 'REJECTED', label: 'Reject', variant: 'danger' },
    { status: 'CANCELLED', label: 'Cancel', variant: 'secondary' },
  ],
  IN_PROGRESS: [
    { status: 'COMPLETED', label: 'Complete appointment', variant: 'primary' },
  ],
}

function formatDate(value) {
  if (!value) return 'Not scheduled'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Invalid date'

  return new Intl.DateTimeFormat('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function toLocalDateTime(value) {
  if (!value) return ''

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function getErrorMessage(error, fallback) {
  return error?.message || fallback
}

function StatusBadge({ status }) {
  return (
    <span className={`vet-status vet-status--${status?.toLowerCase() || 'unknown'}`}>
      {STATUS_LABELS[status] || status || 'Unknown'}
    </span>
  )
}

function BookingDetail({ booking, onClose, onRefresh }) {
  const [staff, setStaff] = useState([])
  const [scheduleDate, setScheduleDate] = useState(
    toLocalDateTime(booking.scheduled_at || booking.preferred_datetime)
  )
  const [staffId, setStaffId] = useState(
    booking.assigned_staff?.id ? String(booking.assigned_staff.id) : ''
  )
  const [duration, setDuration] = useState(
    String(booking.duration_minutes || 60)
  )
  const [notes, setNotes] = useState(booking.staff_notes || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const canSchedule = ['REQUESTED', 'CONFIRMED'].includes(booking.status)
  const actions = NEXT_ACTIONS[booking.status] || []

  useEffect(() => {
    let active = true

    getStaffDirectory()
      .then((result) => {
        if (active) setStaff(result)
      })
      .catch((requestError) => {
        if (active) {
          setError(getErrorMessage(
            requestError,
            'Could not load the active staff directory.'
          ))
        }
      })

    return () => {
      active = false
    }
  }, [])

  async function handleSchedule(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!staffId || !scheduleDate) {
      setError('Select an assigned staff member and appointment date/time.')
      return
    }

    const selectedDate = new Date(scheduleDate)
    if (Number.isNaN(selectedDate.getTime())) {
      setError('Enter a valid appointment date and time.')
      return
    }

    if (selectedDate <= new Date()) {
      setError('The appointment must be scheduled in the future.')
      return
    }

    setSaving(true)

    try {
      await scheduleBooking(booking.id, {
        assigned_staff_id: Number(staffId),
        scheduled_at: selectedDate.toISOString(),
        duration_minutes: Number(duration),
      })
      setSuccess('Appointment schedule saved.')
      await onRefresh(booking.id)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not save the schedule.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleStatusChange(status) {
    setError('')
    setSuccess('')
    setSaving(true)

    try {
      await updateBookingStatus(booking.id, status)
      setSuccess(`Booking updated to ${STATUS_LABELS[status]}.`)
      await onRefresh(booking.id)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not update the booking status.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleNotesSave(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    try {
      await updateBookingNotes(booking.id, { staff_notes: notes })
      setSuccess('Staff notes saved.')
      await onRefresh(booking.id)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not save staff notes.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="vet-detail">
      <div className="vet-detail__header">
        <div>
          <span className="vet-eyebrow">Booking #{booking.id}</span>
          <h3>{booking.customer?.full_name || 'Customer booking'}</h3>
          <StatusBadge status={booking.status} />
        </div>
        <button
          type="button"
          className="vet-icon-button"
          onClick={onClose}
          aria-label="Close booking details"
        >
          <X size={19} />
        </button>
      </div>

      {(error || success) && (
        <div className={`vet-message ${error ? 'vet-message--error' : 'vet-message--success'}`}>
          {error || success}
        </div>
      )}

      <div className="vet-detail__grid">
        <div className="vet-info-card">
          <span>Customer contact</span>
          <strong>{booking.customer?.phone || 'No phone provided'}</strong>
          <small>{booking.customer?.email || 'No email provided'}</small>
        </div>
        <div className="vet-info-card">
          <span>Animal details</span>
          <strong>{booking.animal_count} × {booking.animal_type}</strong>
          <small>{booking.farm_location}</small>
        </div>
        <div className="vet-info-card">
          <span>Requested service</span>
          <strong>{booking.requested_service}</strong>
          <small>Submitted {formatDate(booking.created_at)}</small>
        </div>
        <div className="vet-info-card">
          <span>Preferred appointment</span>
          <strong>{formatDate(booking.preferred_datetime)}</strong>
          <small>Customer's requested time, not a confirmed slot</small>
        </div>
      </div>

      <div className="vet-detail__section">
        <h4>Farm and animal information</h4>
        <dl className="vet-description-list">
          <div><dt>Farm location</dt><dd>{booking.farm_location || 'Not provided'}</dd></div>
          <div><dt>Symptoms / concerns</dt><dd>{booking.symptoms || 'Not provided'}</dd></div>
          <div><dt>Existing veterinarian</dt><dd>{booking.existing_vet || 'Not provided'}</dd></div>
          <div><dt>Last veterinary visit</dt><dd>{booking.last_vet_visit || 'Not provided'}</dd></div>
          <div><dt>Grazing method</dt><dd>{booking.grazing_method || 'Not provided'}</dd></div>
          <div><dt>Previous treatment</dt><dd>{booking.previous_treatment || 'Not provided'}</dd></div>
          <div><dt>Customer notes</dt><dd>{booking.customer_notes || 'None'}</dd></div>
        </dl>
      </div>

      {canSchedule && (
        <div className="vet-detail__section">
          <div className="vet-section-heading">
            <div>
              <h4>{booking.scheduled_at ? 'Reschedule appointment' : 'Assign and schedule'}</h4>
              <p>Choose an active staff member and a future appointment time.</p>
            </div>
            <CalendarDays size={20} />
          </div>

          <form className="vet-form" onSubmit={handleSchedule}>
            <label>
              Assigned staff member
              <select
                value={staffId}
                onChange={(event) => setStaffId(event.target.value)}
                required
              >
                <option value="">Select staff</option>
                {staff.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.full_name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Appointment date and time
              <input
                type="datetime-local"
                value={scheduleDate}
                min={toLocalDateTime(new Date().toISOString())}
                onChange={(event) => setScheduleDate(event.target.value)}
                required
              />
            </label>

            <label>
              Duration
              <select
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                required
              >
                {[15, 30, 45, 60, 90, 120, 180, 240, 480].map((minutes) => (
                  <option key={minutes} value={minutes}>
                    {minutes < 60 ? `${minutes} minutes` : `${minutes / 60} hour${minutes === 60 ? '' : 's'}`}
                  </option>
                ))}
              </select>
            </label>

            <button className="vet-button vet-button--primary" type="submit" disabled={saving || staff.length === 0}>
              {saving ? <LoaderCircle className="vet-spin" size={16} /> : <CalendarDays size={16} />}
              {booking.scheduled_at ? 'Save reschedule' : 'Confirm appointment'}
            </button>
            {staff.length === 0 && (
              <p className="vet-help-text">No active staff members are currently available for assignment.</p>
            )}
          </form>
        </div>
      )}

      {actions.length > 0 && (
        <div className="vet-detail__section">
          <h4>Booking actions</h4>
          <div className="vet-actions">
            {actions.map((action) => (
              <button
                key={action.status}
                type="button"
                className={`vet-button vet-button--${action.variant}`}
                disabled={saving}
                onClick={() => handleStatusChange(action.status)}
              >
                {action.status === 'IN_PROGRESS' && <Clock3 size={16} />}
                {action.status === 'COMPLETED' && <Check size={16} />}
                {action.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="vet-detail__section">
        <div className="vet-section-heading">
          <div>
            <h4>Internal staff notes</h4>
            <p>Visible to staff and administrators, not the customer.</p>
          </div>
          <FileText size={20} />
        </div>
        <form className="vet-form" onSubmit={handleNotesSave}>
          <label>
            Notes
            <textarea
              rows={4}
              maxLength={2000}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Add operational notes for this booking..."
            />
          </label>
          <div className="vet-form-footer">
            <small>{notes.length}/2000 characters</small>
            <button className="vet-button vet-button--secondary" type="submit" disabled={saving}>
              Save notes
            </button>
          </div>
        </form>
      </div>

      <div className="vet-detail__section">
        <h4>Booking activity</h4>
        {booking.events?.length ? (
          <ol className="vet-timeline">
            {booking.events.map((event) => (
              <li key={event.id}>
                <span className="vet-timeline__dot" />
                <div>
                  <strong>{event.event_type.replaceAll('_', ' ')}</strong>
                  {event.note && <p>{event.note}</p>}
                  {event.previous_status && event.new_status && (
                    <p>{STATUS_LABELS[event.previous_status]} → {STATUS_LABELS[event.new_status]}</p>
                  )}
                  <small>{event.actor?.full_name || 'System'} · {formatDate(event.created_at)}</small>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="vet-muted">No activity has been recorded for this booking.</p>
        )}
      </div>
    </section>
  )
}

export default function VeterinaryManagementSection() {
  const [bookings, setBookings] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 20,
    total: 0,
    pages: 1,
  })
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const loadBookings = useCallback(async ({ page = 1, quiet = false } = {}) => {
    if (!quiet) setLoading(true)
    setError('')

    try {
      const result = await getStaffBookings({
        page,
        perPage: 20,
        status,
        search: search.trim(),
      })
      setBookings(result.bookings)
      setPagination(result.pagination)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load veterinary bookings.'))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [status, search])

  useEffect(() => {
    let cancelled = false

    async function fetchBookings() {
      try {
        const result = await getStaffBookings({
          page: 1,
          perPage: 20,
          status,
          search: search.trim(),
        })

        if (cancelled) return

        setBookings(result.bookings)
        setPagination(result.pagination)
        setError('')
      } catch (requestError) {
        if (!cancelled) {
          setError(getErrorMessage(
            requestError,
            'Could not load veterinary bookings.',
          ))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchBookings()

    return () => {
      cancelled = true
    }
  }, [status, search])

  async function refreshSelected(bookingId) {
    await loadBookings({ page: pagination.page, quiet: true })

    if (bookingId) {
      const updated = await getStaffBooking(bookingId)
      setSelectedBooking(updated)
    }
  }

  async function openBooking(bookingId) {
    setSelectedBooking(null)
    setError('')

    try {
      const booking = await getStaffBooking(bookingId)
      setSelectedBooking(booking)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load booking details.'))
    }
  }

  function changePage(nextPage) {
    if (nextPage < 1 || nextPage > pagination.pages) return
    loadBookings({ page: nextPage })
  }

  return (
    <div className="vet-management">
      <div className="vet-page-heading">
        <div>
          <span className="vet-eyebrow">SERVICE OPERATIONS</span>
          <h2>Veterinary bookings</h2>
          <p>Review customer requests, assign staff and manage appointments.</p>
        </div>
        <button
          type="button"
          className="vet-button vet-button--secondary"
          disabled={loading || refreshing}
          onClick={() => {
            setRefreshing(true)
            loadBookings({ page: pagination.page, quiet: true })
          }}
        >
          <RefreshCw size={16} className={refreshing ? 'vet-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="vet-summary">
        <div>
          <span>Total matching bookings</span>
          <strong>{pagination.total}</strong>
        </div>
        <div>
          <span>Currently displayed</span>
          <strong>{bookings.length}</strong>
        </div>
        <div>
          <span>Page</span>
          <strong>{pagination.page} / {pagination.pages}</strong>
        </div>
      </div>

      <div className="vet-toolbar">
        <label className="vet-search">
          <Search size={17} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search customer, service or location"
          />
        </label>
        <select
          className="vet-status-filter"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter bookings by status"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="vet-message vet-message--error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      <div className="vet-workspace">
        <section className="vet-list-panel">
          {loading ? (
            <div className="vet-loading">
              <LoaderCircle className="vet-spin" size={24} />
              <span>Loading bookings...</span>
            </div>
          ) : bookings.length === 0 ? (
            <div className="vet-empty">
              <Stethoscope size={30} />
              <h3>No bookings found</h3>
              <p>Try changing the status filter or search term.</p>
            </div>
          ) : (
            <div className="vet-booking-list">
              {bookings.map((booking) => (
                <button
                  type="button"
                  key={booking.id}
                  className={`vet-booking-card ${selectedBooking?.id === booking.id ? 'is-selected' : ''}`}
                  onClick={() => openBooking(booking.id)}
                >
                  <div className="vet-booking-card__top">
                    <span className="vet-booking-id">#{booking.id}</span>
                    <StatusBadge status={booking.status} />
                  </div>
                  <strong>{booking.customer?.full_name || 'Customer'}</strong>
                  <span>{booking.requested_service} · {booking.animal_type}</span>
                  <div className="vet-booking-card__meta">
                    <span><CalendarDays size={14} /> {formatDate(booking.scheduled_at || booking.preferred_datetime)}</span>
                    <span><UserRound size={14} /> {booking.assigned_staff?.full_name || 'Unassigned'}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="vet-pagination">
            <span>{pagination.total} result{pagination.total === 1 ? '' : 's'}</span>
            <div>
              <button
                type="button"
                aria-label="Previous page"
                disabled={loading || pagination.page <= 1}
                onClick={() => changePage(pagination.page - 1)}
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                aria-label="Next page"
                disabled={loading || pagination.page >= pagination.pages}
                onClick={() => changePage(pagination.page + 1)}
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </section>

        {selectedBooking ? (
          <BookingDetail
            key={selectedBooking.id}
            booking={selectedBooking}
            onClose={() => setSelectedBooking(null)}
            onRefresh={refreshSelected}
          />
        ) : (
          <section className="vet-detail vet-detail--placeholder">
            <Stethoscope size={34} />
            <h3>Select a booking</h3>
            <p>Choose a booking from the list to review its details and manage its appointment.</p>
          </section>
        )}
      </div>
    </div>
  )
}
