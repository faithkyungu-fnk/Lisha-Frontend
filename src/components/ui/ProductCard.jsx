import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, MessageCircle, Plus } from 'lucide-react'
import Button from './Button'
import EarTag from './EarTag'
import { formatPrice } from './formatPrice'
import { formatProductSize } from './formatSize'

// One product standing on the shelf, with its price on an ear tag.
//
// product: as it comes from productService.js.
// product.askFirst: no "Add to cart". The customer asks the shop first.
// askLink: where "Ask the shop" goes, such as a WhatsApp link.
// added: true for a moment after adding, to say "Added".
// onAdd: called with the product and the chosen size.
export default function ProductCard({ product, askLink, added, onAdd }) {
  const { variants } = product
  const firstInStock = variants.find((variant) => variant.inStock)
  const [sizeId, setSizeId] = useState((firstInStock || variants[0])?.id)
  const [photoFailed, setPhotoFailed] = useState(false)

  const size = variants.find((variant) => variant.id === sizeId)
  const mustAsk = product.askFirst || !size
  const isOut = !mustAsk && !size.inStock

  let className = 'ds-product'
  if (isOut) className += ' is-out'
  if (added) className += ' is-added'

  return (
    <article className={className}>
      <div className="ds-stand">
        {product.image && !photoFailed ? (
          <img
            src={product.image}
            alt=""
            loading="lazy"
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <span className="ds-carton">Photo coming</span>
        )}
      </div>
      <div className="ds-plank" />

      <div className="ds-product-details">
        <EarTag>{size?.priceCents ? formatPrice(size.priceCents) : 'Ask for the price'}</EarTag>

        <h3 className="ds-product-name">
          <Link to={`/shop/${product.id}`}>{product.name}</Link>
        </h3>
        {product.brand && <p>{product.brand}</p>}
        {variants.length === 1 && formatProductSize(product.name, size) && (
          <p>{formatProductSize(product.name, size)}</p>
        )}

        <div className="ds-product-buy">
          {variants.length > 1 && (
            <select
              className="ds-input"
              aria-label={`Size of ${product.name}`}
              value={sizeId}
              onChange={(event) => setSizeId(Number(event.target.value))}
            >
              {variants.map((variant, index) => (
                <option key={variant.id} value={variant.id}>
                  {formatProductSize(product.name, variant) || `Option ${index + 1}`}
                  {!variant.inStock && ', out of stock'}
                </option>
              ))}
            </select>
          )}

          {mustAsk ? (
            <Button look="outline" href={askLink}>
              <MessageCircle size={20} aria-hidden="true" />
              Ask the shop
              <span className="ds-hidden"> about {product.name}</span>
            </Button>
          ) : (
            <Button disabled={isOut} onClick={() => onAdd(product, size)}>
              {!isOut && !added && <Plus size={20} aria-hidden="true" />}
              {added && <Check size={20} aria-hidden="true" />}
              {isOut ? 'Out of stock' : added ? 'Added' : 'Add to cart'}
              <span className="ds-hidden">: {product.name}</span>
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
