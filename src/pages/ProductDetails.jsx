
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProducts } from '../services/productService'
import { useCart } from '../context/CartContext'
import './ProductDetails.css'

export default function ProductDetails() {
  const { id } = useParams()
  const { addToCart } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true)

        const products = await getProducts()
        const selectedProduct = products.find(
          (item) => String(item.id) === id
        )

        setProduct(selectedProduct || null)
        setQuantity(1)
        setAdded(false)
      } catch (error) {
        console.error('Could not load product:', error)
        setProduct(null)
      } finally {
        setLoading(false)
      }
    }

    loadProduct()
  }, [id])

  if (loading) {
    return (
      <main className="product-details-page">
        <p className="product-loading">Loading product...</p>
      </main>
    )
  }

  if (!product) {
    return (
      <main className="product-details-page product-not-found">
        <h1>Product not found</h1>
        <p>We could not find the product you are looking for.</p>
        <Link to="/shop" className="back-to-shop">
          Back to shop
        </Link>
      </main>
    )
  }

  function handleAddToCart() {
    addToCart(product, quantity)
    setAdded(true)
  }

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
            onError={(event) => {
              event.currentTarget.onerror = null
              event.currentTarget.src = '/images/product-placeholder.svg'
            }}
          />
        </div>

        <div className="product-details-information">
          <span className="product-details-category">
            {product.category}
          </span>

          <h1>{product.name}</h1>

          <p className="product-details-description">
            {product.description}
          </p>

          <div className="product-details-price">
            <strong>
              {product.price > 0
                ? `KSh ${product.price.toLocaleString('en-KE')}`
                : 'Call for price'}
            </strong>
            <span>{product.unit}</span>
          </div>

          <div className="product-details-divider" />

          <div className="product-quantity">
            <label>Quantity</label>

            <div className="quantity-controls">
              <button
                type="button"
                onClick={() =>
                  setQuantity((value) => Math.max(1, value - 1))
                }
                aria-label="Decrease quantity"
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={() => setQuantity((value) => value + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          <div className="product-details-total">
            <span>Total</span>
            <strong>
              {product.price > 0
                ? `KSh ${(product.price * quantity).toLocaleString('en-KE')}`
                : 'Call for price'}
            </strong>
          </div>

          <button
            type="button"
            className="details-add-cart"
            onClick={handleAddToCart}
          >
            {added ? 'Added to cart!' : 'Add to cart'}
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
        </div>
      </section>
    </main>
  )
}
