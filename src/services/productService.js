const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api'
).replace(/\/+$/, '')

async function apiRequest(path) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        Accept: 'application/json',
      },
    })
  } catch {
    throw new Error(
      'Could not connect to the server. Check that the backend is running.'
    )
  }

  let payload

  try {
    payload = await response.json()
  } catch {
    throw new Error('The server returned an invalid response.')
  }

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object'
        ? payload.message || payload.error
        : null

    throw new Error(
      message || `Request failed with status ${response.status}.`
    )
  }

  return payload
}

function unwrapData(payload) {
  if (
    payload &&
    typeof payload === 'object' &&
    Object.prototype.hasOwnProperty.call(payload, 'data')
  ) {
    return payload.data
  }

  return payload
}

function isRecord(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  )
}

function isValidId(value) {
  return Number.isSafeInteger(value) && value > 0
}

function parseProductId(value) {
  if (
    typeof value === 'string' &&
    /^[1-9]\d*$/.test(value)
  ) {
    const parsed = Number(value)
    return isValidId(parsed) ? parsed : null
  }

  return isValidId(value) ? value : null
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function formatPackSize(value) {
  const rawValue = String(value ?? '').trim()

  if (!/^\d+(\.\d{1,3})?$/.test(rawValue)) {
    throw new Error('The server returned an invalid product pack size.')
  }

  const number = Number(rawValue)

  if (!Number.isFinite(number) || number <= 0) {
    throw new Error('The server returned an invalid product pack size.')
  }

  return number.toLocaleString('en-KE', {
    maximumFractionDigits: 3,
  })
}

function toMinorUnits(amount) {
  const value = String(amount ?? '').trim()

  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    return null
  }

  const [whole, fraction = ''] = value.split('.')
  const cents = `${fraction}00`.slice(0, 2)

  const result = Number(whole) * 100 + Number(cents)

  return Number.isSafeInteger(result) ? result : null
}

function normalizeCategory(category) {
  if (
    !isRecord(category) ||
    !isValidId(category.id) ||
    !isNonEmptyString(category.name) ||
    !isNonEmptyString(category.slug)
  ) {
    throw new Error('The server returned an invalid product category.')
  }

  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
  }
}

function normalizeVariant(variant) {
  if (
    !isRecord(variant) ||
    !isValidId(variant.id) ||
    !isNonEmptyString(variant.sku) ||
    !isNonEmptyString(variant.unit) ||
    typeof variant.in_stock !== 'boolean' ||
    !isNonEmptyString(variant.currency) ||
    !/^[A-Z]{3}$/.test(variant.currency)
  ) {
    throw new Error('The server returned an invalid product variant.')
  }

  const priceCents = toMinorUnits(variant.selling_price)

  if (priceCents === null) {
    throw new Error('The server returned an invalid product price.')
  }

  return {
    id: variant.id,
    sku: variant.sku,
    packSize: formatPackSize(variant.pack_size),
    unit: variant.unit,
    price: variant.selling_price,
    priceCents,
    currency: variant.currency,
    inStock: variant.in_stock,
  }
}

function normalizeProduct(product) {
  if (
    !isRecord(product) ||
    !isValidId(product.id) ||
    !isNonEmptyString(product.name) ||
    !Array.isArray(product.variants)
  ) {
    throw new Error('The server returned an invalid product record.')
  }

  const category = normalizeCategory(product.category)

  return {
    id: product.id,
    name: product.name,
    brand: isNonEmptyString(product.brand) ? product.brand : '',
    category: category.name,
    categoryId: category.id,
    categorySlug: category.slug,
    description: isNonEmptyString(product.description)
      ? product.description
      : '',
    image: isNonEmptyString(product.image_url)
      ? product.image_url
      : '/images/product-placeholder.svg',
    variants: product.variants.map(normalizeVariant),
  }
}

export async function getProducts() {
  const payload = await apiRequest('/products?per_page=100')
  const products = unwrapData(payload)

  if (!Array.isArray(products)) {
    throw new Error('The server returned an invalid product catalogue.')
  }

  return products.map(normalizeProduct)
}

export async function getProductById(id) {
  const productId = parseProductId(id)

  if (productId === null) {
    throw new Error('A valid product ID is required.')
  }

  const payload = await apiRequest(`/products/${productId}`)
  const product = unwrapData(payload)

  if (product === null || product === undefined) {
    return null
  }

  return normalizeProduct(product)
}

export async function getCategories() {
  const payload = await apiRequest('/categories')
  const categories = unwrapData(payload)

  if (
    !Array.isArray(categories) ||
    !categories.every(
      (category) =>
        isRecord(category) &&
        isValidId(category.id) &&
        isNonEmptyString(category.name) &&
        isNonEmptyString(category.slug)
    )
  ) {
    throw new Error('The server returned invalid product categories.')
  }

  return [
    'All',
    ...categories.map((category) => category.name),
  ]
}
