// "10 kg", "3 pieces", "1 litre", "2 litres", "Size 7"
export function formatSize({ packSize, unit }) {
  if (packSize === 'size') return `Size ${unit}`

  const canBePlural = unit === 'litre' || unit === 'piece'
  const isPlural = canBePlural && Number(packSize) > 1
  return `${packSize} ${unit}${isPlural ? 's' : ''}`
}
