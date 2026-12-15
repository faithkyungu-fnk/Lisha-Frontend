import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { CartProvider } from './CartContext'
import { useCart } from './useCart'

const product = {
  id: 1,
  name: 'Hybrid Maize Seeds',
  image: '/images/products/product-1.webp',
  category: 'Seeds',
}

const variant = {
  id: 1,
  sku: 'DEMO-LISHA-001',
  packSize: '2',
  unit: 'kg packet',
  price: '650.00',
  priceCents: 65000,
  currency: 'KES',
  inStock: true,
}

function wrapper({ children }) {
  return <CartProvider>{children}</CartProvider>
}

function formatPrice(cents) {
  const whole = Math.floor(cents / 100)
  const fraction = String(cents % 100).padStart(2, '0')

  return `${whole}.${fraction}`
}

describe('CartContext', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('starts with an empty cart', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    expect(result.current.cartItems).toEqual([])
    expect(result.current.cartCount).toBe(0)
    expect(result.current.cartTotalCents).toBe(0)
  })

  it('adds a product to the cart', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    act(() => {
      result.current.addToCart(product, variant, 2)
    })

    expect(result.current.cartItems).toHaveLength(1)
    expect(result.current.cartItems[0].name).toBe('Hybrid Maize Seeds')
    expect(result.current.cartItems[0].quantity).toBe(2)
    expect(result.current.cartCount).toBe(2)
    expect(result.current.cartTotalCents).toBe(130000)
  })

  it('increases quantity when the same variant is added again', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    act(() => {
      result.current.addToCart(product, variant, 1)
      result.current.addToCart(product, variant, 2)
    })

    expect(result.current.cartItems).toHaveLength(1)
    expect(result.current.cartItems[0].quantity).toBe(3)
    expect(result.current.cartCount).toBe(3)
  })

  it('rejects an out-of-stock variant', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    expect(() => {
      act(() => {
        result.current.addToCart(product, { ...variant, inStock: false })
      })
    }).toThrow('This product variant is currently out of stock.')

    expect(result.current.cartItems).toHaveLength(0)
  })

  it('rejects invalid quantities', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    expect(() => {
      act(() => {
        result.current.addToCart(product, variant, 0)
      })
    }).toThrow('Quantity must be a positive whole number.')

    expect(result.current.cartItems).toHaveLength(0)
  })

  it('updates an item quantity and recalculates the total', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    act(() => {
      result.current.addToCart(product, variant, 1)
    })

    act(() => {
      result.current.updateQuantity(variant.id, 4)
    })

    expect(result.current.cartItems[0].quantity).toBe(4)
    expect(result.current.cartTotalCents).toBe(260000)
  })

  it('removes an item from the cart', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    act(() => {
      result.current.addToCart(product, variant)
    })

    act(() => {
      result.current.removeFromCart(variant.id)
    })

    expect(result.current.cartItems).toHaveLength(0)
    expect(result.current.cartTotalCents).toBe(0)
  })

  it('clears the entire cart', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    act(() => {
      result.current.addToCart(product, variant)
      result.current.clearCart()
    })

    expect(result.current.cartItems).toEqual([])
    expect(result.current.cartCount).toBe(0)
  })

  it('persists cart items in localStorage', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    act(() => {
      result.current.addToCart(product, variant, 2)
    })

    const savedCart = JSON.parse(localStorage.getItem('lisha-cart-v2'))

    expect(savedCart).toHaveLength(1)
    expect(savedCart[0].quantity).toBe(2)
    expect(savedCart[0].variantId).toBe(1)
  })

  it('restores valid cart items from localStorage', () => {
    const savedItem = {
      variantId: 1,
      productId: 1,
      quantity: 3,
      priceCents: 65000,
      name: 'Hybrid Maize Seeds',
    }

    localStorage.setItem('lisha-cart-v2', JSON.stringify([savedItem]))

    const { result } = renderHook(() => useCart(), { wrapper })

    expect(result.current.cartItems).toHaveLength(1)
    expect(result.current.cartItems[0].currency).toBe('KES')
    expect(result.current.cartCount).toBe(3)
    expect(result.current.cartTotalCents).toBe(195000)
  })

  it('ignores invalid saved cart records', () => {
    localStorage.setItem(
      'lisha-cart-v2',
      JSON.stringify([
        {
          variantId: 1,
          productId: 1,
          quantity: -2,
          priceCents: 65000,
        },
      ])
    )

    const { result } = renderHook(() => useCart(), { wrapper })

    expect(result.current.cartItems).toEqual([])
  })

  it('preserves valid saved items when malformed records exist', () => {
    const validItem = {
      variantId: 1,
      productId: 1,
      quantity: 2,
      priceCents: 65000,
      name: 'Hybrid Maize Seeds',
    }

    localStorage.setItem(
      'lisha-cart-v2',
      JSON.stringify([null, validItem, 'invalid'])
    )

    const { result } = renderHook(() => useCart(), { wrapper })

    expect(result.current.cartItems).toHaveLength(1)
    expect(result.current.cartItems[0].name).toBe('Hybrid Maize Seeds')
    expect(result.current.cartTotalCents).toBe(130000)
  })

  it('rejects additions that would overflow the combined cart total', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    const expensiveVariant = {
      ...variant,
      id: 2,
      priceCents: Number.MAX_SAFE_INTEGER,
      price: formatPrice(Number.MAX_SAFE_INTEGER),
    }

    const additionalVariant = {
      ...variant,
      id: 3,
      priceCents: 1,
      price: '0.01',
    }

    act(() => {
      result.current.addToCart(product, expensiveVariant)
    })

    expect(() => {
      act(() => {
        result.current.addToCart(product, additionalVariant)
      })
    }).toThrow(
      'Cart totals exceed the supported safe integer range.'
    )

    expect(result.current.cartItems).toHaveLength(1)
    expect(result.current.cartTotalCents).toBe(Number.MAX_SAFE_INTEGER)
  })

  it('rejects quantity updates that would overflow cart totals', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    const secondProduct = {
      ...product,
      id: 2,
      name: 'Expensive Farm Equipment',
    }

    const expensivePriceCents = Number.MAX_SAFE_INTEGER - 65000

    const expensiveVariant = {
      ...variant,
      id: 2,
      priceCents: expensivePriceCents,
      price: formatPrice(expensivePriceCents),
    }

    act(() => {
      result.current.addToCart(product, variant, 1)
      result.current.addToCart(secondProduct, expensiveVariant, 1)
    })

    expect(result.current.cartTotalCents).toBe(Number.MAX_SAFE_INTEGER)

    act(() => {
      result.current.updateQuantity(variant.id, 2)
    })

    expect(result.current.cartItems[0].quantity).toBe(1)
    expect(result.current.cartTotalCents).toBe(Number.MAX_SAFE_INTEGER)
  })

  it('rejects currencies other than KES', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    expect(() => {
      act(() => {
        result.current.addToCart(product, {
          ...variant,
          currency: 'USD',
        })
      })
    }).toThrow('Only KES products can be added to the cart.')

    expect(result.current.cartItems).toHaveLength(0)
  })

  it('rejects malformed display prices', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    expect(() => {
      act(() => {
        result.current.addToCart(product, {
          ...variant,
          price: '650.001',
        })
      })
    }).toThrow('The product display price is invalid.')

    expect(result.current.cartItems).toHaveLength(0)
  })

  it('rejects display prices that disagree with price cents', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    expect(() => {
      act(() => {
        result.current.addToCart(product, {
          ...variant,
          priceCents: 100,
        })
      })
    }).toThrow('The product price is invalid.')

    expect(result.current.cartItems).toHaveLength(0)
  })
})
