import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiRequest } from './apiClient'
import {
  getCategories,
  getProductById,
  getProducts,
} from './productService'

vi.mock('./apiClient', () => ({
  apiRequest: vi.fn(),
  unwrapData: (payload) =>
    payload &&
    typeof payload === 'object' &&
    Object.prototype.hasOwnProperty.call(payload, 'data')
      ? payload.data
      : payload,
}))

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

function mockPage(products, page = 1, totalPages = 1) {
  return {
    data: products,
    pagination: {
      page,
      per_page: 100,
      total: products.length,
      total_pages: totalPages,
    },
  }
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('productService', () => {
  it('fetches and normalizes the product catalogue', async () => {
    vi.mocked(apiRequest).mockResolvedValue(
      mockPage([mockProduct])
    )

    const products = await getProducts()

    expect(apiRequest).toHaveBeenCalledWith(
      '/products?page=1&per_page=100'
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

  it('fetches every page of a paginated catalogue', async () => {
    const secondProduct = {
      ...mockProduct,
      id: 7,
      name: 'Poultry Feed',
      category: {
        id: 5,
        name: 'Poultry Feed',
        slug: 'poultry-feed',
      },
      variants: [
        {
          ...mockProduct.variants[0],
          id: 7,
          sku: 'DEMO-LISHA-007',
        },
      ],
    }

    vi.mocked(apiRequest)
      .mockResolvedValueOnce(mockPage([mockProduct], 1, 2))
      .mockResolvedValueOnce(mockPage([secondProduct], 2, 2))

    const products = await getProducts()

    expect(apiRequest).toHaveBeenNthCalledWith(
      1,
      '/products?page=1&per_page=100'
    )
    expect(apiRequest).toHaveBeenNthCalledWith(
      2,
      '/products?page=2&per_page=100'
    )
    expect(products).toHaveLength(2)
    expect(products.map((product) => product.id)).toEqual([6, 7])
  })

  it('uses a placeholder image and empty optional fields when absent', async () => {
    const product = {
      ...mockProduct,
      brand: null,
      description: null,
      image_url: null,
    }

    vi.mocked(apiRequest).mockResolvedValue(
      mockPage([product])
    )

    const [normalized] = await getProducts()

    expect(normalized).toMatchObject({
      brand: '',
      description: '',
      image: '/images/product-placeholder.svg',
    })
  })

  it('fetches and normalizes a single product using a numeric ID', async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      data: mockProduct,
    })

    const product = await getProductById(6)

    expect(apiRequest).toHaveBeenCalledWith('/products/6')
    expect(product.id).toBe(6)
    expect(product.name).toBe('Beef Cattle Feed')
    expect(product.variants[0].priceCents).toBe(280000)
  })

  it('accepts a numeric string from React Router parameters', async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      data: mockProduct,
    })

    const product = await getProductById('6')

    expect(product.id).toBe(6)
    expect(apiRequest).toHaveBeenCalledWith('/products/6')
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
    await expect(getProductById(id)).rejects.toThrow(
      'A valid product ID is required.'
    )

    expect(apiRequest).not.toHaveBeenCalled()
  })

  it('returns null when a product does not exist', async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      data: null,
    })

    await expect(getProductById(999)).resolves.toBeNull()
  })

  it('fetches categories and includes All as the first option', async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      data: [
        { id: 8, name: 'Animal Health', slug: 'animal-health' },
        { id: 4, name: 'Beef Feed', slug: 'beef-feed' },
      ],
    })

    const categories = await getCategories()

    expect(apiRequest).toHaveBeenCalledWith('/categories')
    expect(categories).toEqual([
      'All',
      'Animal Health',
      'Beef Feed',
    ])
  })

  it('propagates a backend connection error', async () => {
    vi.mocked(apiRequest).mockRejectedValue(
      new Error('Could not connect to the server.')
    )

    await expect(getProducts()).rejects.toThrow(
      'Could not connect to the server.'
    )
  })

  it('propagates backend error messages', async () => {
    vi.mocked(apiRequest).mockRejectedValue(
      new Error('Product catalogue unavailable.')
    )

    await expect(getProducts()).rejects.toThrow(
      'Product catalogue unavailable.'
    )
  })

  it('rejects an invalid product catalogue response', async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      data: 'not-an-array',
    })

    await expect(getProducts()).rejects.toThrow(
      'The server returned an invalid product catalogue.'
    )
  })

  it('returns an empty catalogue when the server has no products', async () => {
    vi.mocked(apiRequest).mockResolvedValue(
      mockPage([], 1, 0)
    )

    await expect(getProducts()).resolves.toEqual([])
    expect(apiRequest).toHaveBeenCalledOnce()
  })

  it('rejects negative pagination metadata', async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      data: [mockProduct],
      pagination: {
        total_pages: -1,
      },
    })

    await expect(getProducts()).rejects.toThrow(
      'The server returned invalid product pagination.'
    )
  })

  it('rejects a malformed product record', async () => {
    vi.mocked(apiRequest).mockResolvedValue(
      mockPage([{ ...mockProduct, name: '' }])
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

    vi.mocked(apiRequest).mockResolvedValue(
      mockPage([invalidProduct])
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

    vi.mocked(apiRequest).mockResolvedValue(
      mockPage([invalidProduct])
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

    vi.mocked(apiRequest).mockResolvedValue(
      mockPage([invalidProduct])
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

    vi.mocked(apiRequest).mockResolvedValue(
      mockPage([invalidProduct])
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

    vi.mocked(apiRequest).mockResolvedValue(
      mockPage([invalidProduct])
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

    vi.mocked(apiRequest).mockResolvedValue(
      mockPage([invalidProduct])
    )

    await expect(getProducts()).rejects.toThrow(
      'The server returned an invalid product price.'
    )
  })

  it('rejects an invalid categories response', async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      data: null,
    })

    await expect(getCategories()).rejects.toThrow(
      'The server returned invalid product categories.'
    )
  })

  it('rejects malformed category entries', async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      data: [
        { id: 1, name: 'Animal Health' },
        { id: 2, name: '' },
      ],
    })

    await expect(getCategories()).rejects.toThrow(
      'The server returned invalid product categories.'
    )
  })
})
