import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { CartProvider } from '../context/CartContext'
import * as productService from '../services/productService'
import Shop from './Shop'

vi.mock('../services/productService', () => ({
  getProducts: vi.fn(),
  getCategories: vi.fn(),
}))

const products = [
  {
    id: 1,
    name: 'Hybrid Maize Seeds',
    brand: 'Lisha',
    category: 'Seeds',
    description: 'High-quality maize seeds for farming.',
    image: '/images/products/product-1.webp',
    variants: [
      {
        id: 1,
        sku: 'DEMO-LISHA-001',
        packSize: '2',
        unit: 'kg packet',
        price: '650.00',
        priceCents: 65000,
        currency: 'KES',
        inStock: true,
      },
    ],
  },
  {
    id: 2,
    name: 'Beef Cattle Feed',
    brand: 'Lisha',
    category: 'Beef Feed',
    description: 'Nutritious feed for beef cattle.',
    image: '/images/products/product-6.webp',
    variants: [
      {
        id: 2,
        sku: 'DEMO-LISHA-006',
        packSize: '50',
        unit: 'kg bag',
        price: '2800.00',
        priceCents: 280000,
        currency: 'KES',
        inStock: true,
      },
    ],
  },
  {
    id: 3,
    name: 'Unavailable Poultry Feed',
    brand: 'Lisha',
    category: 'Poultry Feed',
    description: 'Poultry feed currently unavailable.',
    image: '/images/product-placeholder.svg',
    variants: [
      {
        id: 3,
        sku: 'DEMO-LISHA-003',
        packSize: '25',
        unit: 'kg bag',
        price: '1500.00',
        priceCents: 150000,
        currency: 'KES',
        inStock: false,
      },
    ],
  },
]

const categories = ['All', 'Seeds', 'Beef Feed', 'Poultry Feed']

function renderShop() {
  return render(
    <MemoryRouter>
      <CartProvider>
        <Shop />
      </CartProvider>
    </MemoryRouter>
  )
}

describe('Shop page', () => {
  beforeEach(() => {
    localStorage.clear()

    vi.mocked(productService.getProducts).mockResolvedValue(products)
    vi.mocked(productService.getCategories).mockResolvedValue(categories)
  })

  it('shows a loading state while fetching shop data', () => {
    vi.mocked(productService.getProducts).mockReturnValue(
      new Promise(() => {})
    )

    renderShop()

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading products...'
    )
  })

  it('loads and displays products from the API', async () => {
    renderShop()

    expect(
      await screen.findByRole('heading', { name: 'Hybrid Maize Seeds' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Beef Cattle Feed' })
    ).toBeInTheDocument()

    expect(screen.getByText('3 products')).toBeInTheDocument()
  })

  it('displays the categories returned by the API', async () => {
    renderShop()

    expect(
      await screen.findByRole('button', { name: 'Seeds' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Beef Feed' })
    ).toBeInTheDocument()
  })

  it('filters products by search text', async () => {
    const user = userEvent.setup()

    renderShop()

    await screen.findByRole('heading', { name: 'Hybrid Maize Seeds' })

    await user.type(
      screen.getByRole('searchbox', { name: 'Search products' }),
      'cattle'
    )

    expect(
      screen.getByRole('heading', { name: 'Beef Cattle Feed' })
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('heading', { name: 'Hybrid Maize Seeds' })
    ).not.toBeInTheDocument()
  })

  it('filters products by category', async () => {
    const user = userEvent.setup()

    renderShop()

    await screen.findByRole('heading', { name: 'Hybrid Maize Seeds' })

    await user.click(screen.getByRole('button', { name: 'Seeds' }))

    expect(
      screen.getByRole('heading', { name: 'Hybrid Maize Seeds' })
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('heading', { name: 'Beef Cattle Feed' })
    ).not.toBeInTheDocument()
  })

  it('combines category filtering with search', async () => {
    const user = userEvent.setup()

    renderShop()

    await screen.findByRole('heading', { name: 'Hybrid Maize Seeds' })

    await user.click(screen.getByRole('button', { name: 'Seeds' }))

    await user.type(
      screen.getByRole('searchbox', { name: 'Search products' }),
      'maize'
    )

    expect(
      screen.getByRole('heading', { name: 'Hybrid Maize Seeds' })
    ).toBeInTheDocument()

    expect(screen.getByText('1 product')).toBeInTheDocument()
  })

  it('shows an empty state when no products match the search', async () => {
    const user = userEvent.setup()

    renderShop()

    await screen.findByRole('heading', { name: 'Hybrid Maize Seeds' })

    await user.type(
      screen.getByRole('searchbox', { name: 'Search products' }),
      'nonexistent product'
    )

    expect(
      screen.getByRole('heading', { name: 'No products found' })
    ).toBeInTheDocument()
  })

  it('adds an available single-variant product to the cart', async () => {
    const user = userEvent.setup()

    renderShop()

    await screen.findByRole('heading', { name: 'Hybrid Maize Seeds' })

    const addButtons = screen.getAllByRole('button', {
      name: 'Add to cart',
    })

    await user.click(addButtons[0])

    expect(screen.getByRole('link', { name: 'View cart (1)' })).toHaveAttribute('href', '/cart')
  })

  it('displays the lowest price among available variants only', async () => {
    vi.mocked(productService.getProducts).mockResolvedValue([
      ...products,
      {
        id: 4,
        name: 'Multi-pack Feed',
        brand: 'Lisha',
        category: 'Poultry Feed',
        description: 'Feed with multiple pack options.',
        image: '/images/product-placeholder.svg',
        variants: [
          {
            id: 4,
            sku: 'DEMO-LISHA-004-A',
            packSize: '10',
            unit: 'kg bag',
            price: '1000.00',
            priceCents: 100000,
            currency: 'KES',
            inStock: false,
          },
          {
            id: 5,
            sku: 'DEMO-LISHA-004-B',
            packSize: '25',
            unit: 'kg bag',
            price: '2000.00',
            priceCents: 200000,
            currency: 'KES',
            inStock: true,
          },
          {
            id: 6,
            sku: 'DEMO-LISHA-004-C',
            packSize: '50',
            unit: 'kg bag',
            price: '3500.00',
            priceCents: 350000,
            currency: 'KES',
            inStock: true,
          },
        ],
      },
    ])

    renderShop()

    const heading = await screen.findByRole('heading', {
      name: 'Multi-pack Feed',
    })
    const productCard = heading.closest('article')

    expect(within(productCard).getByText('From Ksh 2,000.00')).toBeInTheDocument()
    expect(within(productCard).getByText('2 available pack options')).toBeInTheDocument()
    expect(within(productCard).queryByText('From Ksh 1,000.00')).not.toBeInTheDocument()
  })

  it('disables quick-add for an out-of-stock product', async () => {
    renderShop()

    await screen.findByRole('heading', {
      name: 'Unavailable Poultry Feed',
    })

    expect(
      screen.getByRole('button', { name: 'Out of stock' })
    ).toBeDisabled()
  })

  it('shows an error and retries when the API request fails', async () => {
    const user = userEvent.setup()

    vi.mocked(productService.getProducts)
      .mockRejectedValueOnce(new Error('Backend unavailable'))
      .mockResolvedValueOnce(products)

    renderShop()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Backend unavailable'
    )

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(
      await screen.findByRole('heading', { name: 'Hybrid Maize Seeds' })
    ).toBeInTheDocument()

    await waitFor(() => {
      expect(productService.getProducts).toHaveBeenCalledTimes(2)
    })
  })
})
