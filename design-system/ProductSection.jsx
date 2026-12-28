import { useState } from 'react'
import ProductCard from '../src/components/ui/ProductCard'
import ShopToolbar from '../src/components/ui/ShopToolbar'
import Section from './Section'
import Themes from './Themes'

const PHOTOS = '/images/products'

// Examples only. The shop gets its products and prices from the API.
const CATEGORIES = [
  { id: 'all', name: 'All', count: 5 },
  { id: 'feed', name: 'Feed', count: 2 },
  { id: 'seeds', name: 'Seeds', count: 1 },
  { id: 'health', name: 'Animal health', count: 1 },
  { id: 'tools', name: 'Tools', count: 1 },
]

const PRODUCTS = [
  {
    id: 6,
    category: 'feed',
    name: 'Beef Cattle Feed',
    brand: '',
    image: `${PHOTOS}/product-6.webp`,
    variants: [size(1, '50', 'kg bag', 280000)],
  },
  {
    id: 7,
    category: 'feed',
    name: 'Poultry Feed',
    brand: '',
    image: `${PHOTOS}/product-7.webp`,
    variants: [
      size(2, '10', 'kg', 65000),
      size(3, '20', 'kg', 115000, false),
      size(4, '70', 'kg', 380000),
    ],
  },
  {
    id: 1,
    category: 'seeds',
    name: 'Hybrid Maize Seeds',
    brand: '',
    image: `${PHOTOS}/product-1.webp`,
    variants: [size(5, '2', 'kg packet', 65000)],
  },
  {
    id: 2,
    category: 'health',
    name: 'Vetoxy',
    brand: 'Vetcare',
    image: '',
    askFirst: true,
    variants: [size(6, '100', 'ml', 25000)],
  },
  {
    id: 12,
    category: 'tools',
    name: 'Knapsack Sprayer',
    brand: '',
    image: `${PHOTOS}/product-12.webp`,
    variants: [size(7, '16', 'litre unit', 280000, false)],
  },
]

function size(id, packSize, unit, priceCents, inStock = true) {
  return { id, packSize, unit, priceCents, inStock }
}

function ExampleShop() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [addedId, setAddedId] = useState(null)

  const found = PRODUCTS.filter(
    (product) =>
      (category === 'all' || product.category === category) &&
      product.name.toLowerCase().includes(search.trim().toLowerCase())
  )

  return (
    <>
      <ShopToolbar
        search={search}
        onSearch={setSearch}
        categories={CATEGORIES}
        chosen={category}
        onChoose={setCategory}
      />
      <ul className="ds-shelf">
        {found.map((product) => (
          <li key={product.id}>
            <ProductCard
              product={product}
              askLink="https://wa.me/254704158848"
              added={product.id === addedId}
              onAdd={() => setAddedId(product.id)}
            />
          </li>
        ))}
      </ul>
      {found.length === 0 && <p>No product here has that name.</p>}
    </>
  )
}

export default function ProductSection() {
  return (
    <Section
      title="Products, search and categories"
      note="Products stand on one long shelf, and the price is an ear tag hanging from it. In order: one size, a choice of sizes, a photo with its own background, ask the shop, and out of stock. These are examples, not today's prices."
    >
      <Themes>
        <ExampleShop />
      </Themes>
    </Section>
  )
}
