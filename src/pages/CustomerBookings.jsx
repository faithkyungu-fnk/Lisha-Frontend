import { useCallback, useEffect, useState } from 'react'
import {
  CalendarDays,
  Clock3,
  MapPin,
  PawPrint,
  RefreshCw,
  Send,
  XCircle,
} from 'lucide-react'
import {
  cancelCustomerBooking,
  createCustomerBooking,
  getCustomerBookings,
} from '../services/veterinaryService'
import { getMemoizedGetCall } from '../services/apiClient'
import './CustomerBookings.css'

const INITIAL_FORM = {
  animal_type: '',
  animal_count: '1',
  farm_location: '',
  symptoms: '',
  requested_service: '',
  existing_vet: '',
  last_vet_visit: '',
  grazing_method: '',
  previous_treatment: '',
  preferred_datetime: '',
  customer_notes: '',
}

const STATUS_LABELS = {
  REQUESTED: 'Awaiting review',
  CONFIRMED: 'Scheduled',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  REJECTED: 'Rejected',
}

function formatDate(value) {
  if (!value) return 'Not scheduled'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'

  return new Intl.DateTimeFormat('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function localDateTimeMinimum() {
  const date = new Date()
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

function toIsoDateTime(value) {
  if (!value) return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    throw new Error('Enter a valid preferred date and time.')
  }

  if (date.getTime() <= Date.now()) {
    throw new Error('Your preferred date and time must be in the future.')
  }

  return date.toISOString()
}

function StatusBadge({ status }) {
  return (
    <span className={`customer-booking-status status-${status?.toLowerCase()}`}>
      {STATUS_LABELS[status] || status || 'Unknown'}
    </span>
  )
}

function BookingCard({ booking, onCancel, cancellingId }) {
  const canCancel = ['REQUESTED', 'CONFIRMED'].includes(booking.status)
  const isCancelling = cancellingId === booking.id

  async function handleCancel() {
    const confirmed = window.confirm(
      'Cancel this veterinary booking? This action cannot be undone.'
    )

    if (confirmed) {
      await onCancel(booking.id)
    }
  }

  return (
    <article className="customer-booking-card">
      <div className="customer-booking-card-top">
        <div>
          <span className="customer-booking-reference">
            BOOKING #{booking.id}
          </span>
          <h3>{booking.requested_service}</h3>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="customer-booking-details">
        <div>
          <PawPrint size={17} />
          <span>
            {booking.animal_count} {booking.animal_type}
            {booking.animal_count === 1 ? '' : 's'}
          </span>
        </div>
        <div>
          <MapPin size={17} />
          <span>{booking.farm_location}</span>
        </div>
        <div>
          <CalendarDays size={17} />
          <span>
            {booking.scheduled_at
              ? `Appointment: ${formatDate(booking.scheduled_at)}`
              : `Preferred: ${formatDate(booking.preferred_datetime)}`}
          </span>
        </div>
        {booking.assigned_staff?.full_name && (
          <div>
            <Clock3 size={17} />
            <span>Assigned to {booking.assigned_staff.full_name}</span>
          </div>
        )}
      </div>

      <div className="customer-booking-description">
        <strong>Reported concern</strong>
        <p>{booking.symptoms}</p>
      </div>

      <div className="customer-booking-footer">
        <span>Submitted {formatDate(booking.created_at)}</span>
        {canCancel && (
          <button
            type="button"
            className="customer-booking-cancel"
            onClick={handleCancel}
            disabled={isCancelling}
          >
            <XCircle size={16} />
            {isCancelling ? 'Cancelling...' : 'Cancel request'}
          </button>
        )}
      </div>
    </article>
  )
}

export default function CustomerBookings() {
  const [bookings, setBookings] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
  })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [cancellingId, setCancellingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState(INITIAL_FORM)

  const loadBookings = useCallback(async (requestedPage = 1) => {
    setLoading(true)
    setError('')

    try {
      const result = await getCustomerBookings({
        page: requestedPage,
        perPage: 10,
      })

      setBookings(result.bookings)
      setPagination(result.pagination)
    } catch (loadError) {
      setError(loadError.message || 'Could not load your bookings.')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleRefresh = useCallback(() => {
    return getMemoizedGetCall(`/veterinary/bookings?page=${page}&per_page=10`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    })().then(response => {
      const bookings = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : []

      const pagination = response?.pagination || {
        page: 1,
        pages: 1,
        total: 0,
      }

      setBookings(bookings)
      setPagination(pagination)
      setError('')
      setLoading(false)
    }).catch(loadError => {
      setError(loadError.message || 'Could not load your bookings.')
      setLoading(false)
    })
  }, [page])

  useEffect(() => {
    let cancelled = false

    async function fetchBookings() {
      try {
        const result = await getCustomerBookings({
          page,
          perPage: 10,
        })

        if (cancelled) return

        setBookings(result.bookings)
        setPagination(result.pagination)
        setError('')
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message || 'Could not load your bookings.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchBookings()

    return () => {
      cancelled = true
    }
  }, [page])

  function updateField(event) {
    const { name, value } = event.target
    setForm(current => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    const animalCount = Number(form.animal_count)

    if (
      !Number.isInteger(animalCount) ||
      animalCount < 1 ||
      animalCount > 1000
    ) {
      setError('Animal count must be a whole number between 1 and 1,000.')
      return
    }

    setSubmitting(true)

    try {
      const payload = {
        animal_type: form.animal_type.trim(),
        animal_count: animalCount,
        farm_location: form.farm_location.trim(),
        symptoms: form.symptoms.trim(),
        requested_service: form.requested_service.trim(),
        existing_vet: form.existing_vet.trim() || null,
        last_vet_visit: form.last_vet_visit || null,
        grazing_method: form.grazing_method.trim() || null,
        previous_treatment: form.previous_treatment.trim() || null,
        preferred_datetime: toIsoDateTime(form.preferred_datetime),
        customer_notes: form.customer_notes.trim() || null,
      }

      await createCustomerBooking(payload)
      setForm(INITIAL_FORM)
      setPage(1)
      await loadBookings(1)
      setSuccess(
        'Your veterinary request has been submitted. It is awaiting review and is not yet a confirmed appointment.'
      )
    } catch (submitError) {
      setError(submitError.message || 'Could not submit your booking request.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCancel(bookingId) {
    setCancellingId(bookingId)
    setError('')
    setSuccess('')

    try {
      await cancelCustomerBooking(bookingId)
      await loadBookings(page)
      setSuccess('Your veterinary booking has been cancelled.')
    } catch (cancelError) {
      setError(cancelError.message || 'Could not cancel this booking.')
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <main className="customer-bookings-page">
      <div className="customer-bookings-container">
        <header className="customer-bookings-heading">
          <span className="customer-bookings-eyebrow">ANIMAL HEALTH SERVICES</span>
          <h1>Veterinary bookings</h1>
          <p>
            Request veterinary support for your livestock and track the
            progress of your service requests.
          </p>
        </header>

        <section className="customer-booking-notice" aria-label="Booking information">
          <CalendarDays size={21} />
          <div>
            <strong>How booking requests work</strong>
            <p>
              Submitting a request does not confirm an appointment.
              Our staff will review your request, assign a veterinary
              team member and schedule the appointment.
            </p>
          </div>
        </section>

        {error && <p className="customer-booking-message error" role="alert">{error}</p>}
        {success && <p className="customer-booking-message success" role="status">{success}</p>}

        <section className="customer-booking-form-section">
          <div className="customer-booking-section-heading">
            <div>
              <span>NEW REQUEST</span>
              <h2>Request veterinary support</h2>
              <p>Provide details about your animals and the assistance required.</p>
            </div>
          </div>

          <form className="customer-booking-form" onSubmit={handleSubmit}>
            <div className="customer-form-grid">
              <label>
                Animal type *
                <input
                  name="animal_type"
                  value={form.animal_type}
                  onChange={updateField}
                  maxLength={80}
                  placeholder="e.g. Dairy cattle, poultry, goats"
                  required
                />
              </label>

              <label>
                Number of animals *
                <input
                  name="animal_count"
                  type="number"
                  min="1"
                  max="1000"
                  step="1"
                  value={form.animal_count}
                  onChange={updateField}
                  required
                />
              </label>

              <label className="customer-form-full">
                Farm location *
                <input
                  name="farm_location"
                  value={form.farm_location}
                  onChange={updateField}
                  maxLength={300}
                  placeholder="Area, village or directions to your farm"
                  required
                />
              </label>

              <label>
                Service required *
                <select
                  name="requested_service"
                  value={form.requested_service}
                  onChange={updateField}
                  required
                >
                  <option value="">Select a service</option>
                  <option value="Livestock Health Consultation">Livestock health consultation</option>
                  <option value="Poultry Health Support">Poultry health support</option>
                  <option value="Disease Prevention Guidance">Disease prevention guidance</option>
                  <option value="Vaccination Guidance">Vaccination guidance</option>
                  <option value="Deworming Programmes">Deworming programmes</option>
                  <option value="Animal Nutrition Advice">Animal nutrition advice</option>
                  <option value="Farm Visits">Farm visit</option>
                  <option value="Other Veterinary Support">Other veterinary support</option>
                </select>
              </label>

              <label>
                Preferred appointment date and time
                <input
                  name="preferred_datetime"
                  type="datetime-local"
                  min={localDateTimeMinimum()}
                  value={form.preferred_datetime}
                  onChange={updateField}
                />
                <small>This is a preference, not a confirmed appointment.</small>
              </label>

              <label className="customer-form-full">
                Symptoms or reason for requesting support *
                <textarea
                  name="symptoms"
                  value={form.symptoms}
                  onChange={updateField}
                  maxLength={5000}
                  rows={4}
                  placeholder="Describe the symptoms, concerns or support required."
                  required
                />
              </label>

              <div className="customer-form-subgrid customer-form-full">
                <label>
                  Existing veterinarian
                  <input
                    name="existing_vet"
                    value={form.existing_vet}
                    onChange={updateField}
                    maxLength={150}
                    placeholder="Name, if applicable"
                  />
                </label>

                <label>
                  Date of last veterinary visit
                  <input
                    name="last_vet_visit"
                    type="date"
                    value={form.last_vet_visit}
                    onChange={updateField}
                  />
                </label>

                <label>
                  Grazing method
                  <input
                    name="grazing_method"
                    value={form.grazing_method}
                    onChange={updateField}
                    maxLength={80}
                    placeholder="e.g. Zero grazing, open grazing"
                  />
                </label>
              </div>

              <label className="customer-form-full">
                Previous treatment
                <textarea
                  name="previous_treatment"
                  value={form.previous_treatment}
                  onChange={updateField}
                  maxLength={3000}
                  rows={3}
                  placeholder="Mention any previous treatment."
                />
              </label>

              <label className="customer-form-full">
                Additional notes
                <textarea
                  name="customer_notes"
                  value={form.customer_notes}
                  onChange={updateField}
                  maxLength={1000}
                  rows={3}
                  placeholder="Anything else our team should know?"
                />
              </label>
            </div>

            <div className="customer-booking-form-actions">
              <button type="submit" disabled={submitting}>
                <Send size={17} />
                {submitting ? 'Submitting request...' : 'Submit veterinary request'}
              </button>
            </div>
          </form>
        </section>

        <section className="customer-booking-history">
          <div className="customer-booking-section-heading history-heading">
            <div>
              <span>YOUR ACTIVITY</span>
              <h2>Booking history</h2>
              <p>{pagination.total} request{pagination.total === 1 ? '' : 's'} submitted</p>
            </div>

            <button
              type="button"
              className="customer-booking-refresh"
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="customer-booking-empty">Loading your bookings...</p>
          ) : bookings.length === 0 ? (
            <div className="customer-booking-empty">
              <PawPrint size={30} />
              <strong>No veterinary requests yet</strong>
              <p>Your submitted requests will appear here.</p>
            </div>
          ) : (
            <div className="customer-booking-list">
              {bookings.map(booking => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  onCancel={handleCancel}
                  cancellingId={cancellingId}
                />
              ))}
            </div>
          )}

          {pagination.pages > 1 && (
            <div className="customer-booking-pagination">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage(current => current - 1)}
              >
                Previous
              </button>
              <span>Page {page} of {pagination.pages}</span>
              <button
                type="button"
                disabled={page >= pagination.pages || loading}
                onClick={() => setPage(current => current + 1)}
              >
                Next
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
