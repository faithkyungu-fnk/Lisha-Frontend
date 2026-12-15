import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { CartProvider } from '../context/CartContext'
import * as productService from '../services/productService'
import ProductDetails from './ProductDetails'

vi.mock('../services/productService', () => ({
  getProductById: vi.fn(),
}))

const product = {
  id: 6,
  name: 'Beef Cattle Feed',
  brand: 'Lisha',
  category: 'Beef Feed',
  description: 'Nutritious feed for beef cattle.',
  image: '/images/products/product-6.webp',
  variants: [
    {
      id: 6,
      sku: 'DEMO-LISHA-006',
      packSize: '50',
      unit: 'kg bag',
      price: '2800.00',
      priceCents: 280000,
      currency: 'KES',
      inStock: true,
    },
    {
      id: 7,
      sku: 'DEMO-LISHA-007',
      packSize: '25',
      unit: 'kg bag',
      price: '1500.00',
      priceCents: 150000,
      currency: 'KES',
      inStock: false,
    },
    {
      id: 8,
      sku: 'DEMO-LISHA-008',
      packSize: '10',
      unit: 'kg bag',
      price: '700.00',
      priceCents: 70000,
      currency: 'KES',
      inStock: true,
    },
  ],
}

function renderProductDetails(initialEntry = '/shop/6') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <CartProvider>
        <Routes>
          <Route path="/shop/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<h1>Your Cart</h1>} />
          <Route path="/shop" element={<h1>Shop</h1>} />
          <Route path="/" element={<h1>Home</h1>} />
        </Routes>
      </CartProvider>
    </MemoryRouter>
  )
}

describe('ProductDetails page', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.mocked(productService.getProductById).mockResolvedValue(product)
  })

  it('shows a loading state while fetching the product', () => {
    vi.mocked(productService.getProductById).mockReturnValue(
      new Promise(() => {})
    )

    renderProductDetails()

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading product...'
    )
  })

  it('loads and displays product information', async () => {
    renderProductDetails()

    expect(
      await screen.findByRole('heading', { name: 'Beef Cattle Feed' })
    ).toBeInTheDocument()

    expect(screen.getByText('Beef Feed')).toBeInTheDocument()
    expect(
      screen.getByText('Nutritious feed for beef cattle.')
    ).toBeInTheDocument()
    expect(screen.getByText('Available')).toBeInTheDocument()
  })

  it('requests the product using the route ID', async () => {
    renderProductDetails('/shop/6')

    await screen.findByRole('heading', { name: 'Beef Cattle Feed' })

    expect(productService.getProductById).toHaveBeenCalledWith('6')
  })

  it('selects the first available variant by default', async () => {
    renderProductDetails()

    await screen.findByRole('heading', { name: 'Beef Cattle Feed' })

    expect(screen.getByLabelText('Pack size')).toHaveValue('6')
    expect(screen.getByText('Available')).toBeInTheDocument()
    expect(screen.getAllByText(/Ksh\s*2,800\.00/)[0]).toBeInTheDocument()
  })

  it('changes the selected variant and resets quantity', async () => {
    const user = userEvent.setup()

    renderProductDetails()

    await screen.findByRole('heading', { name: 'Beef Cattle Feed' })

    await user.click(screen.getByRole('button', {
      name: 'Increase quantity',
    }))

    expect(screen.getByText('2', { selector: '.quantity-controls span' }))
      .toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Pack size'), '8')

    expect(screen.getByText('1', { selector: '.quantity-controls span' }))
      .toBeInTheDocument()
    expect(screen.getAllByText(/Ksh\s*700\.00/)[0]).toBeInTheDocument()
  })

  it('shows the out-of-stock status when an unavailable variant is selected', async () => {
    const user = userEvent.setup()

    renderProductDetails()

    await screen.findByRole('heading', { name: 'Beef Cattle Feed' })

    await user.selectOptions(screen.getByLabelText('Pack size'), '7')

    expect(
      screen.getByText('Currently out of stock')
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Out of stock' })
    ).toBeDisabled()
  })

  it('does not allow quantity to decrease below one', async () => {

    renderProductDetails()

    await screen.findByRole('heading', { name: 'Beef Cattle Feed' })

    expect(
      screen.getByRole('group', { name: 'Quantity' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Decrease quantity' })
    ).toBeDisabled()

    expect(
      screen.getByText('1', { selector: '.quantity-controls span' })
    ).toBeInTheDocument()
  })

  it('updates the total when quantity increases', async () => {
    const user = userEvent.setup()

    renderProductDetails()

    await screen.findByRole('heading', { name: 'Beef Cattle Feed' })

    await user.click(screen.getByRole('button', {
      name: 'Increase quantity',
    }))

    expect(
      screen.getAllByText(/Ksh\s*5,600\.00/)[0]
    ).toBeInTheDocument()
  })

  it('adds the selected product variant to the cart', async () => {
    const user = userEvent.setup()

    renderProductDetails()

    await screen.findByRole('heading', { name: 'Beef Cattle Feed' })

    await user.click(screen.getByRole('button', { name: 'Add to cart' }))

    expect(
      await screen.findByRole('button', { name: 'Added to cart!' })
    ).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'View your cart' }))
      .toHaveAttribute('href', '/cart')
  })

  it('shows the product not found state when the API returns null', async () => {
    vi.mocked(productService.getProductById).mockResolvedValue(null)

    renderProductDetails()

    expect(
      await screen.findByRole('heading', { name: 'Product not found' })
    ).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'Back to shop' }))
      .toHaveAttribute('href', '/shop')
  })

  it('shows an error state when the API request fails', async () => {
    vi.mocked(productService.getProductById).mockRejectedValue(
      new Error('Backend unavailable')
    )

    renderProductDetails()

    expect(
      await screen.findByRole('heading', { name: 'Unable to load product' })
    ).toBeInTheDocument()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Backend unavailable'
    )
  })

  it('disables quantity increases when the next subtotal would be unsafe', async () => {
    vi.mocked(productService.getProductById).mockResolvedValue({
      ...product,
      variants: [
        {
          ...product.variants[0],
          priceCents: Number.MAX_SAFE_INTEGER,
        },
      ],
    })

    renderProductDetails()

    await screen.findByRole('heading', { name: 'Beef Cattle Feed' })

    expect(
      screen.getByRole('button', { name: 'Increase quantity' })
    ).toBeDisabled()

    expect(
      screen.getByRole('button', { name: 'Decrease quantity' })
    ).toBeDisabled()
  })

  it('displays a single variant without a pack selector', async () => {
    vi.mocked(productService.getProductById).mockResolvedValue({
      ...product,
      variants: [product.variants[0]],
    })

    renderProductDetails()

    await screen.findByRole('heading', { name: 'Beef Cattle Feed' })

    expect(screen.queryByLabelText('Pack size')).not.toBeInTheDocument()
    expect(screen.getByText('Available')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add to cart' }))
      .toBeEnabled()
  })

  it('shows a message when the product has no variants', async () => {
    vi.mocked(productService.getProductById).mockResolvedValue({
      ...product,
      variants: [],
    })

    renderProductDetails()

    expect(
      await screen.findByText(
        'No active pack options are currently available.'
      )
    ).toBeInTheDocument()
  })
})
