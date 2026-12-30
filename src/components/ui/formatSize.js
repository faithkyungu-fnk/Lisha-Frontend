// Format a meaningful customer-facing pack or size label.
// The internal unit remains unchanged; "each" is simply not useful display text.
export function formatSize({ packSize, unit } = {}) {
  if (!unit || String(unit).toLowerCase() === 'each') return ''

  if (packSize === 'size') return `Size ${unit}`

  if (packSize === null || packSize === undefined || packSize === '') {
    return ''
  }

  const canBePlural = unit === 'litre' || unit === 'piece'
  const isPlural = canBePlural && Number(packSize) > 1

  return `${packSize} ${unit}${isPlural ? 's' : ''}`
}

// Avoid repeating a pack size that is already included in the product name.
export function formatProductSize(productName, variant) {
  const label = formatSize(variant)
  if (!label) return ''

  const normalize = (value) =>
    String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')

  const normalizedLabel = normalize(label)
  const normalizedName = normalize(productName)

  return normalizedLabel && normalizedName.includes(normalizedLabel)
    ? ''
    : label
}
