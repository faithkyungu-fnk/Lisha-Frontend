import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  getCategories,
  getProductById,
  getProducts,
} from './productService'

const mockProduct = {
  id: 6,
  name: 'Beef Cattle Feed',
  brand: null,
  category: {
    id: 4,
    name: 'Beef Feed',
    slug: 'beef-feed',
  },
  description: 'Supplementary feed for beef cattle.',
  image_url: '/images/products/product-6.webp',
  variants: [
    {
      id: 6,
      sku: 'DEMO-LISHA-006',
      pack_size: '50.000',
      unit: 'kg bag',
      selling_price: '2800.00',
      currency: 'KES',
      in_stock: true,
    },
  ],
}

function mockResponse(data, options = {}) {
  return {
    ok: options.ok ?? true,
    status: options.status ?? 200,
    json: vi.fn().mockResolvedValue(data),
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('productService', () => {
  it('fetches and normalizes the product catalogue', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ data: [mockProduct] })
    )
    vi.stubGlobal('fetch', fetchMock)

    const products = await getProducts()

    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:5000/api/products?per_page=100',
      { headers: { Accept: 'application/json' } }
    )

    expect(products).toHaveLength(1)
    expect(products[0]).toMatchObject({
      id: 6,
      name: 'Beef Cattle Feed',
      brand: '',
      category: 'Beef Feed',
      categoryId: 4,
      categorySlug: 'beef-feed',
      image: '/images/products/product-6.webp',
    })

    expect(products[0].variants[0]).toMatchObject({
      id: 6,
      sku: 'DEMO-LISHA-006',
      packSize: '50',
      unit: 'kg bag',
      price: '2800.00',
      priceCents: 280000,
      currency: 'KES',
      inStock: true,
    })
  })

  it('uses a placeholder image and empty optional fields when absent', async () => {
    const product = {
      ...mockProduct,
      brand: null,
      description: null,
      image_url: null,
    }

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({ data: [product] })
      )
    )

    const [normalized] = await getProducts()

    expect(normalized).toMatchObject({
      brand: '',
      description: '',
      image: '/images/product-placeholder.svg',
    })
  })

  it('fetches and normalizes a single product using a numeric ID', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ data: mockProduct })
    )
    vi.stubGlobal('fetch', fetchMock)

    const product = await getProductById(6)

    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:5000/api/products/6',
      { headers: { Accept: 'application/json' } }
    )
    expect(product.id).toBe(6)
    expect(product.name).toBe('Beef Cattle Feed')
    expect(product.variants[0].priceCents).toBe(280000)
  })

  it('accepts a numeric string from React Router parameters', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ data: mockProduct })
    )
    vi.stubGlobal('fetch', fetchMock)

    const product = await getProductById('6')

    expect(product.id).toBe(6)
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:5000/api/products/6',
      { headers: { Accept: 'application/json' } }
    )
  })

  it.each([
    'product/6',
    '',
    ' 6 ',
    '6.5',
    '-6',
    '0',
    '9007199254740992',
    null,
    undefined,
    {},
  ])('rejects an invalid product ID: %s without making a request', async (id) => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(getProductById(id)).rejects.toThrow(
      'A valid product ID is required.'
    )

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns null when a product does not exist', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({ data: null })
      )
    )

    await expect(getProductById(999)).resolves.toBeNull()
  })

  it('fetches categories and includes All as the first option', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({
          data: [
            { id: 8, name: 'Animal Health', slug: 'animal-health' },
            { id: 4, name: 'Beef Feed', slug: 'beef-feed' },
          ],
        })
      )
    )

    const categories = await getCategories()

    expect(categories).toEqual([
      'All',
      'Animal Health',
      'Beef Feed',
    ])
  })

  it('throws a useful error when the backend is unreachable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Connection refused'))
    )

    await expect(getProducts()).rejects.toThrow(
      'Could not connect to the server.'
    )
  })

  it('uses the backend error message for failed HTTP responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse(
          { message: 'Product catalogue unavailable.' },
          { ok: false, status: 503 }
        )
      )
    )

    await expect(getProducts()).rejects.toThrow(
      'Product catalogue unavailable.'
    )
  })

  it('rejects an invalid product catalogue response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({ data: 'not-an-array' })
      )
    )

    await expect(getProducts()).rejects.toThrow(
      'The server returned an invalid product catalogue.'
    )
  })

  it('rejects a malformed product record', async () => {
    const invalidProduct = {
      ...mockProduct,
      name: '',
    }

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({ data: [invalidProduct] })
      )
    )

    await expect(getProducts()).rejects.toThrow(
      'The server returned an invalid product record.'
    )
  })

  it('rejects a malformed product category', async () => {
    const invalidProduct = {
      ...mockProduct,
      category: {
        id: 4,
        name: 'Beef Feed',
        slug: '',
      },
    }

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({ data: [invalidProduct] })
      )
    )

    await expect(getProducts()).rejects.toThrow(
      'The server returned an invalid product category.'
    )
  })

  it('rejects a malformed product variant', async () => {
    const invalidProduct = {
      ...mockProduct,
      variants: [
        {
          ...mockProduct.variants[0],
          id: null,
        },
      ],
    }

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({ data: [invalidProduct] })
      )
    )

    await expect(getProducts()).rejects.toThrow(
      'The server returned an invalid product variant.'
    )
  })

  it('rejects non-boolean stock availability', async () => {
    const invalidProduct = {
      ...mockProduct,
      variants: [
        {
          ...mockProduct.variants[0],
          in_stock: 'false',
        },
      ],
    }

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({ data: [invalidProduct] })
      )
    )

    await expect(getProducts()).rejects.toThrow(
      'The server returned an invalid product variant.'
    )
  })

  it('rejects an invalid currency code', async () => {
    const invalidProduct = {
      ...mockProduct,
      variants: [
        {
          ...mockProduct.variants[0],
          currency: 'KESX',
        },
      ],
    }

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({ data: [invalidProduct] })
      )
    )

    await expect(getProducts()).rejects.toThrow(
      'The server returned an invalid product variant.'
    )
  })

  it('rejects an invalid product pack size', async () => {
    const invalidProduct = {
      ...mockProduct,
      variants: [
        {
          ...mockProduct.variants[0],
          pack_size: '0',
        },
      ],
    }

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({ data: [invalidProduct] })
      )
    )

    await expect(getProducts()).rejects.toThrow(
      'The server returned an invalid product pack size.'
    )
  })

  it('rejects an invalid product selling price', async () => {
    const invalidProduct = {
      ...mockProduct,
      variants: [
        {
          ...mockProduct.variants[0],
          selling_price: 'invalid-price',
        },
      ],
    }

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({ data: [invalidProduct] })
      )
    )

    await expect(getProducts()).rejects.toThrow(
      'The server returned an invalid product price.'
    )
  })

  it('rejects an invalid categories response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({ data: null })
      )
    )

    await expect(getCategories()).rejects.toThrow(
      'The server returned invalid product categories.'
    )
  })

  it('rejects malformed category entries', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockResponse({
          data: [
            { id: 1, name: 'Animal Health' },
            { id: 2, name: '' },
          ],
        })
      )
    )

    await expect(getCategories()).rejects.toThrow(
      'The server returned invalid product categories.'
    )
  })

  it('handles invalid JSON returned by the backend', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: vi.fn().mockRejectedValue(new Error('Invalid JSON')),
      })
    )

    await expect(getProducts()).rejects.toThrow(
      'The server returned an invalid response.'
    )
  })
})
