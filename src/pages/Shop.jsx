
import { useMemo, useState } from 'react'
import { categories, products } from '../data/products'
import './Shop.css'

export default function Shop() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [cartCount, setCartCount] = useState(0)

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
  }, [activeCategory, search])

  return (
    <main className="shop-page">
      <section className="shop-hero">
        <div className="shop-hero-content">
          <span className="eyebrow">LISHA AGROVET COLLECTION</span>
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

          <div className="cart-summary">
            <span>🛒</span>
            <div>
              <strong>{cartCount} items</strong>
              <small>Cart preview</small>
            </div>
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
            <span>{filteredProducts.length} products</span>
          </div>

          <div className="product-grid">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none'
                    }}
                  />
                </div>

                <div className="product-information">
                  <span className="product-category">
                    {product.category}
                  </span>

                  <h3>{product.name}</h3>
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
                      onClick={() => setCartCount((count) => count + 1)}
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
              <p>Try another search or choose a different category.</p>
            </div>
          )}
        </section>
      </section>
    </main>
  )
}
