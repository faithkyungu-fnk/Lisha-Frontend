// Every status the backend stores, with the words people read and a tone.
// The stored values do not change; this is only how they are shown.
export const STATUSES = {
  // Orders
  PENDING_PAYMENT: ['Waiting for payment', 'warning'],
  PAID: ['Paid', 'success'],
  PAYMENT_FAILED: ['Payment failed', 'danger'],

  // Collection
  AWAITING_PAYMENT: ['Waiting for payment', 'warning'],
  READY_FOR_COLLECTION: ['Ready to collect', 'info'],
  COLLECTED: ['Collected', 'success'],
  NOT_TRACKED: ['Not tracked', 'neutral'],
  NOT_APPLICABLE: ['Not applicable', 'neutral'],

  // Payments
  PENDING: ['Pending', 'warning'],
  PROCESSING: ['Processing', 'info'],
  SUCCESS: ['Paid', 'success'],
  FAILED: ['Failed', 'danger'],

  // Vet bookings
  REQUESTED: ['Requested', 'warning'],
  CONFIRMED: ['Confirmed', 'info'],
  IN_PROGRESS: ['In progress', 'info'],
  COMPLETED: ['Completed', 'success'],
  REJECTED: ['Declined', 'danger'],

  // Training articles
  DRAFT: ['Draft', 'neutral'],
  PUBLISHED: ['Published', 'success'],
  ARCHIVED: ['Archived', 'neutral'],

  // Shared
  CANCELLED: ['Cancelled', 'neutral'],
  EXPIRED: ['Expired', 'neutral'],

  // Stock
  in_stock: ['In stock', 'success'],
  low_stock: ['Low stock', 'warning'],
  out_of_stock: ['Out of stock', 'danger'],
}
