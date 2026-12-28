// 280000 cents becomes "KES 2,800". Cents only show when there are some.
export function formatPrice(cents) {
  const shillings = cents / 100
  const digits = Number.isInteger(shillings) ? 0 : 2

  return `KES ${shillings.toLocaleString('en-KE', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`
}
