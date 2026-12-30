import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, getCategories } from '../services/productService'
import { useCart } from '../context/useCart'
import { formatProductSize } from '../components/ui/formatSize'
import './Shop.css'
function formatPrice(cents, currency = 'KES') {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(cents / 100)
}
function formatCount(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}
export default function Shop() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState(['All'])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cartError, setCartError] = useState('')
  const [cartFeedback, setCartFeedback] = useState(null)
  const [justAddedProductId, setJustAddedProductId] = useState(null)
  const [retryCount, setRetryCount] = useState(0)
  const feedbackTimerRef = useRef(null)
  const { addToCart, cartItems, cartCount } = useCart()
  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current)
      }
    }
  }, [])
  useEffect(() => {
    let cancelled = false
    async function loadShopData() {
      setLoading(true)
      setError('')
      try {
        const [productData, categoryData] = await Promise.all([
          getProducts(),
          getCategories(),
        ])
        if (cancelled) return
        setProducts(productData)
        setCategories(categoryData)
      } catch (err) {
        if (cancelled) return
        console.error('Failed to load shop data:', err)
        setError(
          err.message || 'We could not load the products. Please try again.'
        )
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }
    loadShopData()
    return () => {
      cancelled = true
    }
  }, [retryCount])
  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === 'All' ||
        product.category === activeCategory
      const searchableText = [
        product.name,
        product.brand,
        product.category,
        product.description,
      ].join(' ').toLowerCase()
      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch)
      return matchesCategory && matchesSearch
    })
  }, [products, activeCategory, search])
  function handleQuickAdd(product, variant) {
    try {
      addToCart(product, variant)
      setCartError('')
      const existingItem = cartItems.find((item) => item.variantId === variant.id)
      const nextQuantity = (existingItem?.quantity || 0) + 1
      setCartFeedback({
        productName: product.name,
        packLabel: formatProductSize(product.name, variant),
        quantity: nextQuantity,
      })
      setJustAddedProductId(product.id)
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current)
      }
      feedbackTimerRef.current = window.setTimeout(() => {
        setJustAddedProductId(null)
      }, 1800)
    } catch (err) {
      setCartError(err.message || 'Could not add this item to your cart.')
    }
  }
  return (
    <main className="shop-page">
      <section className="shop-container">
        <div className="shop-topbar">
          <div>
            <span className="eyebrow">OUR PRODUCTS</span>
            <h2>Shop agricultural supplies</h2>
            <p>Find the right supplies for your farm.</p>
          </div>
        </div>
        <div className="shop-controls">
          <input
            type="search"
            placeholder="Search feeds, seeds, equipment..."
            aria-label="Search products"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div
            className="category-filters"
            role="group"
            aria-label="Filter by category"
          >
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={activeCategory === category ? 'selected' : ''}
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
        <section id="shop-products">
          <div className="results-heading">
            <h2>
              {activeCategory === 'All' ? 'All products' : activeCategory}
            </h2>
            <span>
              {loading
                ? 'Loading...'
                : formatCount(filteredProducts.length, 'product')}
            </span>
          </div>
          {loading && (
            <p className="shop-message" role="status">
              Loading products...
            </p>
          )}
          {!loading && error && (
            <div className="empty-products" role="alert">
              <h3>Unable to load products</h3>
              <p>{error}</p>
              <button
                type="button"
                className="add-cart-button"
                onClick={() => setRetryCount((count) => count + 1)}
              >
                Try again
              </button>
            </div>
          )}
          {!loading && !error && (
            <>
              {cartError && (
                <p className="shop-message" role="alert">
                  {cartError}
                </p>
              )}
              {cartFeedback && (
                <div className="shop-cart-feedback" role="status" aria-live="polite">
                  <span>
                    Added <strong>{cartFeedback.productName}</strong>
                    {cartFeedback.packLabel && <> ({cartFeedback.packLabel})</>} to your cart
                    {' · '}
                    Quantity in cart: <strong>{cartFeedback.quantity}</strong>
                  </span>
                  <Link to="/cart" className="shop-cart-feedback-link">
                    View cart ({formatCount(cartCount, 'item')}) →
                  </Link>
                </div>
              )}
              <div className="product-grid">
                {filteredProducts.map((product) => {
                  const variants = Array.isArray(product.variants)
                    ? product.variants
                    : []
                  const availableVariants = variants
                    .filter((variant) => variant.inStock)
                    .sort((a, b) => a.priceCents - b.priceCents)
                  const lowestPriceVariant = availableVariants[0]
                  const singleVariant =
                    variants.length === 1 ? variants[0] : null
                  return (
                    <article className="product-card" key={product.id}>
                      <Link
                        to={`/shop/${product.id}`}
                        className="product-card-image-link"
                        aria-label={`View ${product.name}`}
                      >
                        <div className="product-image">
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            decoding="async"
                            width="400"
                            height="300"
                            onError={(event) => {
                              event.currentTarget.onerror = null
                              event.currentTarget.src =
                                '/images/product-placeholder.svg'
                            }}
                          />
                        </div>
                      </Link>
                      <div className="product-information">
                        <span className="product-category">
                          {product.category}
                        </span>
                        <h3>
                          <Link
                            to={`/shop/${product.id}`}
                            className="product-title-link"
                          >
                            {product.name}
                          </Link>
                        </h3>
                        <p>{product.description}</p>
                        <div className="product-card-bottom">
                          <div className="product-price">
                            {lowestPriceVariant ? (
                              <>
                                <strong>
                                  {availableVariants.length > 1 ? 'From ' : ''}
                                  {formatPrice(
                                    lowestPriceVariant.priceCents,
                                    lowestPriceVariant.currency
                                  )}
                                </strong>
                                <small>
                                  {variants.length === 1
                                    ? formatProductSize(product.name, lowestPriceVariant)
                                    : `${availableVariants.length} available pack options`}
                                </small>
                              </>
                            ) : (
                              <>
                                <strong>Unavailable</strong>
                                <small>
                                  {variants.length > 0
                                    ? 'All pack options are out of stock'
                                    : 'No active pack options'}
                                </small>
                              </>
                            )}
                          </div>
                          {singleVariant ? (
                            <button
                              type="button"
                              className="add-cart-button"
                              disabled={!singleVariant.inStock}
                              onClick={() =>
                                handleQuickAdd(product, singleVariant)
                              }
                            >
                              {!singleVariant.inStock
                                ? 'Out of stock'
                                : justAddedProductId === product.id
                                  ? 'Added ✓'
                                  : 'Add to cart'}
                            </button>
                          ) : (
                            <Link
                              to={`/shop/${product.id}`}
                              className="add-cart-button"
                            >
                              {availableVariants.length > 0
                                ? 'Choose pack'
                                : 'View details'}
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
              {filteredProducts.length === 0 && (
                <div className="empty-products">
                  <h3>No products found</h3>
                  <p>
                    Try another search or choose a different category.
                  </p>
                </div>
              )}
            </>
          )}
        </section>
      </section>
      {cartCount > 0 && (
        <aside className="floating-cart" aria-label="Your cart">
          <div className="floating-cart-images" aria-hidden="true">
            {cartItems.slice(0, 3).map((item) => (
              <img
                key={item.variantId}
                src={item.image || '/images/product-placeholder.svg'}
                alt=""
                onError={(event) => {
                  event.currentTarget.onerror = null
                  event.currentTarget.src = '/images/product-placeholder.svg'
                }}
              />
            ))}
          </div>
          <span role="status">
            {cartCount} {cartCount === 1 ? 'item' : 'items'}
          </span>
          <Link to="/cart">View cart</Link>
        </aside>
      )}
    </main>
  )
}
