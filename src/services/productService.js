import { apiRequest, unwrapData } from './apiClient'

const PRODUCTS_PER_PAGE = 100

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

const LOCAL_PRODUCT_IMAGE_FALLBACKS = {
  8: '/images/products/product-8.webp',
}

function resolveProductImage(product) {
  const url = isNonEmptyString(product.image_url) ? product.image_url.trim() : ''

  if (!url || url.includes('nitrocdn.com')) {
    return LOCAL_PRODUCT_IMAGE_FALLBACKS[product.id] || '/images/product-placeholder.svg'
  }

  return url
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
    image: resolveProductImage(product),
    variants: product.variants.map(normalizeVariant),
  }
}

async function getProductPage(page) {
  const payload = await apiRequest(
    `/products?page=${page}&per_page=${PRODUCTS_PER_PAGE}`
  )
  const products = unwrapData(payload)

  if (!Array.isArray(products)) {
    throw new Error('The server returned an invalid product catalogue.')
  }

  const pagination = payload?.pagination

  if (
    pagination &&
    (
      !Number.isSafeInteger(pagination.total_pages) ||
      pagination.total_pages < 0
    )
  ) {
    throw new Error('The server returned invalid product pagination.')
  }

  return {
    products,
    totalPages: pagination?.total_pages ?? 1,
  }
}

export async function getProducts() {
  const allProducts = []
  let page = 1
  let totalPages = 1

  while (page <= totalPages) {
    const result = await getProductPage(page)

    allProducts.push(...result.products)
    totalPages = result.totalPages
    page += 1
  }

  return allProducts.map(normalizeProduct)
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
