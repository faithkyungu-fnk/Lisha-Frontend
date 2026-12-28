import { useEffect, useMemo, useRef, useState } from 'react'
import { CartContext } from './cart-context'
const CART_STORAGE_KEY = 'lisha-cart-v2'
const CART_CURRENCY = 'KES'
function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0
}
function parsePriceToCents(price) {
  if (
    typeof price !== 'string' ||
    !/^\d+(\.\d{1,2})?$/.test(price.trim())
  ) {
    return null
  }
  const [wholePart, fractionPart = ''] = price.trim().split('.')
  const wholeCents = Number(wholePart) * 100
  const fractionCents = Number(fractionPart.padEnd(2, '0'))
  const totalCents = wholeCents + fractionCents
  return Number.isSafeInteger(totalCents) ? totalCents : null
}
function isValidCartItem(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    !Array.isArray(item) &&
    isPositiveInteger(item.variantId) &&
    isPositiveInteger(item.productId) &&
    isPositiveInteger(item.quantity) &&
    Number.isSafeInteger(item.priceCents) &&
    item.priceCents >= 0 &&
    Number.isSafeInteger(item.priceCents * item.quantity) &&
    typeof item.name === 'string' &&
    item.name.trim().length > 0 &&
    (
      item.currency === undefined ||
      item.currency === CART_CURRENCY
    )
  )
}
function calculateTotals(items) {
  return items.reduce(
    (totals, item) => {
      const nextCount = totals.cartCount + item.quantity
      const nextTotal =
        totals.cartTotalCents + item.priceCents * item.quantity
      if (
        !Number.isSafeInteger(nextCount) ||
        !Number.isSafeInteger(nextTotal)
      ) {
        throw new Error(
          'Cart totals exceed the supported safe integer range.'
        )
      }
      return {
        cartCount: nextCount,
        cartTotalCents: nextTotal,
      }
    },
    {
      cartCount: 0,
      cartTotalCents: 0,
    }
  )
}
function loadCart() {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY)
    if (!savedCart) return []
    const parsedCart = JSON.parse(savedCart)
    if (!Array.isArray(parsedCart)) return []
    const validItems = parsedCart
      .filter(isValidCartItem)
      .map((item) => ({
        ...item,
        currency: CART_CURRENCY,
      }))
    try {
      calculateTotals(validItems)
      return validItems
    } catch {
      return []
    }
  } catch {
    return []
  }
}
function validateProductAndVariant(product, variant, quantity) {
  if (
    !product ||
    typeof product !== 'object' ||
    !isPositiveInteger(product.id) ||
    typeof product.name !== 'string' ||
    !product.name.trim() ||
    !variant ||
    typeof variant !== 'object' ||
    !isPositiveInteger(variant.id)
  ) {
    throw new Error('A valid product and variant are required.')
  }
  if (variant.inStock !== true) {
    throw new Error('This product variant is currently out of stock.')
  }
  if (!isPositiveInteger(quantity)) {
    throw new Error('Quantity must be a positive whole number.')
  }
  if (variant.currency !== CART_CURRENCY) {
    throw new Error('Only KES products can be added to the cart.')
  }
  const displayPriceCents = parsePriceToCents(variant.price)
  if (displayPriceCents === null) {
    throw new Error('The product display price is invalid.')
  }
  if (
    !Number.isSafeInteger(variant.priceCents) ||
    variant.priceCents < 0 ||
    variant.priceCents !== displayPriceCents ||
    !Number.isSafeInteger(variant.priceCents * quantity)
  ) {
    throw new Error('The product price is invalid.')
  }
}
export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(loadCart)
  const cartItemsRef = useRef(cartItems)
  function commitCart(nextItems) {
    cartItemsRef.current = nextItems
    setCartItems(nextItems)
  }
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems))
    } catch (error) {
      console.error('Could not save cart:', error)
    }
  }, [cartItems])
  function addToCart(product, variant, quantity = 1) {
    validateProductAndVariant(product, variant, quantity)
    const currentItems = cartItemsRef.current
    const existingItem = currentItems.find(
      (item) => item.variantId === variant.id
    )
    let nextItems
    let addedInfo
    if (existingItem) {
      const nextQuantity = existingItem.quantity + quantity
      if (!Number.isSafeInteger(nextQuantity)) {
        throw new Error('The requested cart quantity is too large.')
      }
      addedInfo = {
        name: existingItem.name,
        image: existingItem.image || '',
        variantId: existingItem.variantId,
        quantity: nextQuantity,
      }
      nextItems = currentItems.map((item) =>
        item.variantId === variant.id
          ? {
              ...item,
              quantity: nextQuantity,
              price: variant.price,
              priceCents: variant.priceCents,
              currency: CART_CURRENCY,
            }
          : item
      )
    } else {
      const newItem = {
        variantId: variant.id,
        productId: product.id,
        sku: variant.sku || '',
        name: product.name,
        image: product.image || '',
        category: product.category || '',
        packSize: variant.packSize || '',
        unit: variant.unit || '',
        price: variant.price,
        priceCents: variant.priceCents,
        currency: CART_CURRENCY,
        inStock: variant.inStock,
        quantity,
      }
      addedInfo = {
        name: newItem.name,
        image: newItem.image || '',
        variantId: newItem.variantId,
        quantity: newItem.quantity,
      }
      nextItems = [
        ...currentItems,
        newItem,
      ]
    }
    calculateTotals(nextItems)
    commitCart(nextItems)
    try {
      localStorage.setItem(
        'lisha-cart-recent-add',
        JSON.stringify({
          items: [{
            name: addedInfo.name,
            image: addedInfo.image,
            variantId: addedInfo.variantId,
            quantity: addedInfo.quantity,
          }],
          message: addedInfo.message,
          savedAt: Date.now(),
        })
      )
    } catch {
      // Ignore storage errors.
    }
  }
  function updateQuantity(variantId, quantity) {
    if (!isPositiveInteger(quantity)) return
    const currentItems = cartItemsRef.current
    const nextItems = currentItems.map((item) =>
      item.variantId === variantId
        ? { ...item, quantity }
        : item
    )
    try {
      calculateTotals(nextItems)
      commitCart(nextItems)
    } catch {
      // Preserve the current cart when the proposed update is invalid.
    }
  }
  function removeFromCart(variantId) {
    const nextItems = cartItemsRef.current.filter(
      (item) => item.variantId !== variantId
    )
    commitCart(nextItems)
  }
  function clearCart() {
    commitCart([])
  }
  const { cartCount, cartTotalCents } = useMemo(
    () => calculateTotals(cartItems),
    [cartItems]
  )
  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotalCents,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
