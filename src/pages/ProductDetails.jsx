import { useEffect, useId, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProductById } from '../services/productService'
import { useCart } from '../context/useCart'
import { formatProductSize } from '../components/ui/formatSize'
import './ProductDetails.css'

function formatPrice(cents, currency = 'KES') {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(cents / 100)
}

export default function ProductDetails() {
  const { id } = useParams()
  const quantityLabelId = useId()
  const { addToCart } = useCart()

  const [product, setProduct] = useState(null)
  const [selectedVariantId, setSelectedVariantId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [cartError, setCartError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadProduct() {
      try {
        setLoading(true)
        setError('')
        setProduct(null)
        setSelectedVariantId('')
        setQuantity(1)
        setAdded(false)
        setCartError('')

        const selectedProduct = await getProductById(id)

        if (cancelled) return

        setProduct(selectedProduct)

        const firstAvailableVariant = selectedProduct?.variants.find(
          (variant) => variant.inStock
        )

        const initialVariant =
          firstAvailableVariant || selectedProduct?.variants[0]

        setSelectedVariantId(
          initialVariant ? String(initialVariant.id) : ''
        )
      } catch (err) {
        if (!cancelled) {
          console.error('Could not load product:', err)
          setError(err.message || 'Could not load this product.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadProduct()

    return () => {
      cancelled = true
    }
  }, [id])

  const selectedVariant = useMemo(
    () =>
      product?.variants.find(
        (variant) => String(variant.id) === selectedVariantId
      ) || null,
    [product, selectedVariantId]
  )

  if (loading) {
    return (
      <main className="product-details-page">
        <p className="product-loading" role="status">
          Loading product...
        </p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="product-details-page product-not-found">
        <h1>Unable to load product</h1>
        <p role="alert">{error}</p>
        <Link to="/shop" className="back-to-shop">
          Back to shop
        </Link>
      </main>
    )
  }

  if (!product) {
    return (
      <main className="product-details-page product-not-found">
        <h1>Product not found</h1>
        <p>This product may have been removed or is no longer available.</p>
        <Link to="/shop" className="back-to-shop">
          Back to shop
        </Link>
      </main>
    )
  }

  function handleAddToCart() {
    try {
      setCartError('')

      if (!selectedVariant) {
        setCartError('Please select a pack option.')
        return
      }

      if (!selectedVariant.inStock) {
        setCartError('This pack is currently out of stock.')
        return
      }

      addToCart(product, selectedVariant, quantity)
      setAdded(true)
    } catch (err) {
      setCartError(err.message || 'Could not add this item to your cart.')
    }
  }

  const maxSafeQuantity =
    selectedVariant?.priceCents > 0
      ? Math.floor(Number.MAX_SAFE_INTEGER / selectedVariant.priceCents)
      : Number.MAX_SAFE_INTEGER

  const canIncreaseQuantity = quantity < maxSafeQuantity

  const totalCents = selectedVariant
    ? selectedVariant.priceCents * quantity
    : 0

  return (
    <main className="product-details-page">
      <div className="product-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/shop">Shop</Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      <section className="product-details-container">
        <div className="product-details-image">
          <img
            src={product.image}
            alt={product.name}
            decoding="async"
            fetchPriority="high"
          />
        </div>

        <div className="product-details-information">
          <span className="product-details-category">
            {product.category}
          </span>

          <h1>{product.name}</h1>

          {product.brand && <p>{product.brand}</p>}

          <p className="product-details-description">
            {product.description}
          </p>

          {product.variants.length > 0 ? (
            <>
              {product.variants.length > 1 && (
                <div className="product-variant-selector">
                  <label htmlFor="product-variant">Pack size</label>
                  <select
                    id="product-variant"
                    value={selectedVariantId}
                    onChange={(event) => {
                      setSelectedVariantId(event.target.value)
                      setQuantity(1)
                      setAdded(false)
                      setCartError('')
                    }}
                  >
                    {product.variants.map((variant, index) => (
                      <option key={variant.id} value={variant.id}>
                        {formatProductSize(product.name, variant) || `Option ${index + 1}`}
                        {' — '}
                        {formatPrice(variant.priceCents, variant.currency)}
                        {variant.inStock ? '' : ' (Out of stock)'}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedVariant && (
                <>
                  <div className="product-details-price">
                    <strong>
                      {formatPrice(
                        selectedVariant.priceCents,
                        selectedVariant.currency
                      )}
                    </strong>
                    {formatProductSize(product.name, selectedVariant) && (
                      <span>
                        {formatProductSize(product.name, selectedVariant)}
                      </span>
                    )}
                  </div>

                  <p className="product-stock-status">
                    {selectedVariant.inStock
                      ? 'Available'
                      : 'Currently out of stock'}
                  </p>

                  <div className="product-details-divider" />

                  <div
                    className="product-quantity"
                    role="group"
                    aria-labelledby={quantityLabelId}
                  >
                    <span id={quantityLabelId}>Quantity</span>

                    <div className="quantity-controls">
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((value) => Math.max(1, value - 1))
                        }
                        disabled={quantity <= 1}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>

                      <span aria-live="polite" aria-atomic="true">
                        {quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          setQuantity((value) =>
                            Math.min(value + 1, maxSafeQuantity)
                          )
                          setAdded(false)
                        }}
                        disabled={!canIncreaseQuantity}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="product-details-total">
                    <span>Total</span>
                    <strong>
                      {formatPrice(totalCents, selectedVariant.currency)}
                    </strong>
                  </div>

                  {cartError && (
                    <p className="product-cart-error" role="alert">
                      {cartError}
                    </p>
                  )}

                  <button
                    type="button"
                    className="details-add-cart"
                    onClick={handleAddToCart}
                    disabled={!selectedVariant.inStock}
                  >
                    {!selectedVariant.inStock
                      ? 'Out of stock'
                      : added
                        ? 'Added to cart!'
                        : 'Add to cart'}
                  </button>

                  {added && (
                    <Link to="/cart" className="continue-shopping">
                      View your cart
                    </Link>
                  )}

                  {!added && (
                    <Link to="/shop" className="continue-shopping">
                      Continue shopping
                    </Link>
                  )}
                </>
              )}
            </>
          ) : (
            <p className="product-stock-status">
              No active pack options are currently available.
            </p>
          )}
        </div>
      </section>
    </main>
  )
}
