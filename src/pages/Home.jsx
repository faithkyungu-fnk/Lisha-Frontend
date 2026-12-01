
import { Link } from 'react-router-dom'
import './Home.css'

const categories = [
  {
    name: 'Seeds',
    description: 'Quality seeds for a productive harvest.',
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=700',
  },
  {
    name: 'Fertilizers',
    description: 'Give your crops the nutrients they need.',
    image: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=700',
  },
  {
    name: 'Poultry Feed',
    description: 'Nutritious feed for healthy, productive poultry.',
    image: 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=700',
  },
{
  name: 'Dairy Feed',
  description: 'Quality nutrition for healthier dairy cows.',
  image: 'https://images.unsplash.com/photo-1649391901960-053fd25684d1?w=700',
},  {
    name: 'Animal Health',
    description: 'Products to support livestock health and care.',
    image: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?w=700',
  },
  {
    name: 'Crop Protection',
    description: 'Protect your crops against pests and diseases.',
    image: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?w=700',
  },
]

const services = [
  {
    number: '01',
    title: 'Veterinary Support',
    description:
      'Get support for livestock health, vaccination, treatment and general animal care.',
    icon: '🐄',
  },
  {
    number: '02',
    title: 'Farmer Training',
    description:
      'Build your farming knowledge through practical agricultural training and guidance.',
    icon: '🌱',
  },
]

export default function Home() {
  return (
    <main className="home-page">

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            YOUR AGRICULTURAL PARTNER
          </span>

          <h1>
            Grow.
            <span> Protect.</span>
            <strong> Thrive.</strong>
          </h1>

          <p className="hero-description">
            Everything your farm needs to flourish. From quality seeds
            and animal feeds to livestock health products and practical
            farming support, Lisha Agrovet is here for your farming journey.
          </p>

          <div className="hero-buttons">
            <Link to="/shop" className="primary-button">
              Explore Our Shop <span>→</span>
            </Link>

            <Link to="/contact" className="secondary-button">
              Talk to Us
            </Link>
          </div>

          <div className="hero-points">
            <span>✓ Crop solutions</span>
            <span>✓ Livestock care</span>
            <span>✓ Farming support</span>
          </div>
        </div>

        {/* MAIN FARM IMAGE ONLY */}
        <div className="hero-visual">
          <img
            className="hero-main-image"
            src="https://research4agrinnovation.org/app/uploads/2017/07/c-Heike-Baumuller-maize-field-in-Migori-Kenya-scaled.jpg"
            alt="Green maize growing in a Kenyan shamba"
          />

          <div className="hero-image-overlay"></div>
        </div>
      </section>

      {/* BRAND STRIP */}
      <section className="brand-strip">
        <div>
          <span className="strip-icon">🌱</span>
          <div>
            <strong>GROW</strong>
            <small>Quality farm inputs</small>
          </div>
        </div>

        <div>
          <span className="strip-icon">🌿</span>
          <div>
            <strong>PROTECT</strong>
            <small>Care for crops and animals</small>
          </div>
        </div>

        <div>
          <span className="strip-icon">🌾</span>
          <div>
            <strong>THRIVE</strong>
            <small>Better farming outcomes</small>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="categories-section">
        <div className="section-heading">
          <span>WHAT YOU NEED FOR YOUR FARM</span>
          <h2>Everything Your Farm Needs.</h2>
          <p>
            Explore our range of agricultural products and find the
            right supplies for your farm.
          </p>
        </div>

        <div className="categories-grid">
          {categories.map((category) => (
            <Link
              to="/shop"
              className="category-card"
              key={category.name}
            >
              <div className="category-image">
                <img src={category.image} alt={category.name} />
                <span className="category-arrow">↗</span>
              </div>

              <div className="category-content">
                <h3>{category.name}</h3>
                <p>{category.description}</p>
                <span className="category-link">
                  Explore products →
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="categories-action">
          <Link to="/shop" className="outline-button">
            View All Products →
          </Link>
        </div>
      </section>

      {/* SERVICES */}
      <section className="services-section">
        <div className="services-intro">
          <span>MORE THAN AN AGROVET</span>
          <h2>Supporting You Beyond Farm Supplies.</h2>
          <p>
            Farming is a journey. We want to support you with products,
            knowledge and services that help you make informed farming
            decisions.
          </p>

          <Link to="/services" className="services-button">
            Discover Our Services →
          </Link>
        </div>

        <div className="services-grid">
          {services.map((service) => (
            <article className="service-card" key={service.number}>
              <div className="service-card-top">
                <span className="service-icon">{service.icon}</span>
                <span className="service-number">{service.number}</span>
              </div>

              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <Link to="/services">Learn more →</Link>
            </article>
          ))}
        </div>
      </section>

      {/* CLOSING BANNER */}
      <section className="closing-banner">
        <span>YOUR FARM. YOUR FUTURE.</span>

        <h2>Let's Make Every Season Count.</h2>

        <p>
          Find the supplies and support you need to move your farm forward.
          Your farming success matters to us.
        </p>

        <Link to="/shop" className="closing-button">
          Shop With Lisha Agrovet →
        </Link>
      </section>

    </main>
  )
}
