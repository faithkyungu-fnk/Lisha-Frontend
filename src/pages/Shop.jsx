
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, getCategories } from '../services/productService'
import { useCart } from '../context/CartContext'
import './Shop.css'

export default function Shop() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState(['All'])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const { addToCart, cartCount } = useCart()

  useEffect(() => {
    async function loadShopData() {
      try {
        setLoading(true)
        setError('')

        const [productData, categoryData] = await Promise.all([
          getProducts(),
          getCategories(),
        ])

        setProducts(productData)
        setCategories(categoryData)
      } catch (err) {
        console.error('Failed to load shop data:', err)
        setError('We could not load the products. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadShopData()
  }, [])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === 'All' ||
        product.category === activeCategory

      const matchesSearch = `${product.name} ${product.category}`
        .toLowerCase()
        .includes(search.toLowerCase())

      return matchesCategory && matchesSearch
    })
  }, [products, activeCategory, search])

  return (
    <main className="shop-page">
      <section className="shop-hero">
        <div className="shop-hero-content">
          <span className="eyebrow">LISHA AGRIVITA COLLECTION</span>
          <h1>Everything Your Farm Needs.</h1>
          <p>
            Explore agricultural supplies, livestock feeds,
            crop protection products and farming equipment.
          </p>

          <a href="#shop-products" className="shop-hero-button">
            Explore products
          </a>
        </div>
      </section>

      <section className="shop-container">
        <div className="shop-topbar">
          <div>
            <span className="eyebrow">OUR PRODUCTS</span>
            <h2>Shop agricultural supplies</h2>
            <p>Find the right supplies for your farm.</p>
          </div>

          <Link to="/cart" className="cart-summary">
            <span>🛒</span>
            <div>
              <strong>{cartCount} items</strong>
              <small>View your cart</small>
            </div>
          </Link>
        </div>

        <div className="shop-controls">
          <input
            type="search"
            placeholder="Search feeds, seeds, equipment..."
            aria-label="Search products"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="category-filters">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={activeCategory === category ? 'selected' : ''}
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
              {loading ? 'Loading...' : `${filteredProducts.length} products`}
            </span>
          </div>

          {loading && <p className="shop-message">Loading products...</p>}

          {!loading && error && (
            <div className="empty-products">
              <h3>Unable to load products</h3>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="product-grid">
                {filteredProducts.map((product) => (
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
                          {product.price > 0 ? (
                            <>
                              <strong>
                                KSh {product.price.toLocaleString('en-KE')}
                              </strong>
                              <small>{product.unit}</small>
                            </>
                          ) : (
                            <>
                              <strong>Call for price</strong>
                              {product.unit && <small>{product.unit}</small>}
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          className="add-cart-button"
                          onClick={() => addToCart(product)}
                        >
                          Add to cart
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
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
    </main>
  )
}
