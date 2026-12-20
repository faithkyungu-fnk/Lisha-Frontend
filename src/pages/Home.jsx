import { Link } from 'react-router-dom'
import './Home.css'

const SOLUTIONS = [
  {
    name: 'Crop Production',
    description:
      'Seeds, fertilizers, crop nutrition, crop protection products and essential farm inputs for productive farming.',
    image: '/images/company/image3.jpeg',
  },
  {
    name: 'Livestock Solutions',
    description:
      'Animal health products, feeds, supplements, vitamins and minerals to support healthy livestock.',
    image: '/images/company/image7.jpeg',
  },
  {
    name: 'Farm Support',
    description:
      'Practical farming recommendations and professional support tailored to your farm’s needs.',
    image: '/images/company/image4.jpeg',
  },
]

const solutions = SOLUTIONS

const services = [
  {
    title: 'Veterinary Support',
    description:
      'Access professional veterinary guidance, animal health consultations and support for livestock management.',
    icon: '🐄',
  },
  {
    title: 'Farmer Training',
    description:
      'Learn through farmer education, practical guidance and ongoing engagement to help improve farm outcomes.',
    icon: '🌱',
  },
]

const learningTopics = [
  {
    icon: '🌽',
    title: 'Crop production',
    description:
      'Learn about land preparation, seed selection, planting, soil health and managing common crop challenges.',
    topics: 'Maize · Beans · Coffee · Vegetables',
  },
  {
    icon: '🐔',
    title: 'Poultry keeping',
    description:
      'Understand poultry housing, feeding, hygiene, flock management and the importance of vaccination programmes.',
    topics: 'Housing · Feeding · Hygiene · Health',
  },
  {
    icon: '🐄',
    title: 'Livestock care',
    description:
      'Explore practical ways to support healthy animals through nutrition, proper housing and veterinary care.',
    topics: 'Dairy · Goats · Sheep · Cattle',
  },
]

export default function Home() {
  return (
    <main className="home-page">
      {/* LOGO ON ITS OWN */}
      <section className="home-logo">
        <div className="logo-mark">
          <img
            className="logo-image"
            src="/lisha-logo.png"
            alt="Lisha Agrivita"
            fetchPriority="high"
            decoding="async"
          />
          <p className="logo-tagline">Grow · Protect · Thrive</p>
        </div>
      </section>

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            PROFESSIONAL AGROVET & FARM SOLUTIONS
          </span>

          <h1>
            Your Farm.
            <span> Our Expertise.</span>
            <strong> Better Outcomes.</strong>
          </h1>

          <p className="hero-description">
            Lisha Agrivita is your partner in agriculture, providing quality
            agricultural inputs, livestock products and professional farm
            support. We bring products and practical knowledge together to
            help farmers make informed decisions and improve productivity.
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
            <span>✓ Quality farm inputs</span>
            <span>✓ Livestock solutions</span>
            <span>✓ Professional support</span>
          </div>
        </div>

        <div className="hero-visual">
          <img
            className="hero-main-image"
            src="/images/company/image2.jpeg"
            alt="Agricultural landscape representing the farming community"
            fetchPriority="high"
            decoding="async"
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
            <small>Quality agricultural inputs</small>
          </div>
        </div>

        <div>
          <span className="strip-icon">🌿</span>
          <div>
            <strong>PROTECT</strong>
            <small>Crop and livestock care</small>
          </div>
        </div>

        <div>
          <span className="strip-icon">🌾</span>
          <div>
            <strong>THRIVE</strong>
            <small>Better farm outcomes</small>
          </div>
        </div>
      </section>

      {/* COMPANY SOLUTIONS */}
      <section className="categories-section">
        <div className="section-heading">
          <span>WHAT WE DO</span>
          <h2>Solutions for Every Farming Journey.</h2>
          <p>
            From crop production to livestock care, we combine quality
            products with practical knowledge to support farmers.
          </p>
        </div>

        <div className="categories-grid">
          {solutions.map((solution) => (
            <Link to="/shop" className="category-card" key={solution.name}>
              <div className="category-image">
                <img
                  src={solution.image}
                  alt={solution.name}
                  width="600"
                  height="375"
                  loading="lazy"
                  decoding="async"
                />
                <span className="category-arrow">↗</span>
              </div>

              <div className="category-content">
                <h3>{solution.name}</h3>
                <p>{solution.description}</p>
                <span className="category-link">Explore more →</span>
              </div>
            </Link>
          ))}
        </div>

        <div className="categories-action">
          <Link to="/shop" className="outline-button">
            Explore Our Products →
          </Link>
        </div>
      </section>

      {/* PROFESSIONAL SUPPORT */}
      <section className="services-section">
        <div className="services-intro">
          <span>MORE THAN AN AGROVET</span>
          <h2>Professional Support Beyond the Shop.</h2>
          <p>
            We believe the right product works best when supported by the
            right knowledge. Through professional consultations, farm visits,
            on-farm assessments and farmer education, we aim to build lasting
            relationships with the farming community.
          </p>

          <Link to="/services" className="services-button">
            Discover Our Services →
          </Link>
        </div>

        <div className="services-grid">
          {services.map((service) => (
            <article className="service-card" key={service.title}>
              <div className="service-card-top">
                <span className="service-icon" aria-hidden="true">
                  {service.icon}
                </span>
              </div>

              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <Link to="/services">Learn more →</Link>
            </article>
          ))}
        </div>
      </section>

      {/* FARMER LEARNING */}
      <section
        style={{
          padding: '75px 6%',
          background: 'var(--section-background, #f5f7f1)',
        }}
      >
        <div style={{ maxWidth: '1150px', margin: '0 auto' }}>
          <div className="section-heading">
            <span>KNOWLEDGE FOR BETTER FARMING</span>
            <h2>Learn. Apply. Grow.</h2>
            <p>
              Farming comes with questions. Our learning centre is designed
              to share practical knowledge that helps farmers make informed
              decisions about their crops and animals.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '20px',
              marginTop: '35px',
            }}
          >
            {learningTopics.map((topic) => (
              <article
                key={topic.title}
                style={{
                  background: 'var(--card-background, #ffffff)',
                  border: '1px solid var(--card-border, #e5e9e1)',
                  borderRadius: '14px',
                  padding: '25px',
                }}
              >
                <div className="learning-topic-icon" aria-hidden="true">
                  {topic.icon}
                </div>
                <h3 style={{ marginBottom: '10px' }}>{topic.title}</h3>
                <p style={{ lineHeight: 1.7 }}>{topic.description}</p>
                <small style={{ display: 'block', marginTop: '16px' }}>
                  {topic.topics}
                </small>
              </article>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '32px' }}>
            <Link to="/training" className="primary-button">
              Visit Farmer Learning Centre →
            </Link>
          </div>
        </div>
      </section>

      {/* COMPANY PROMISE */}
      <section className="closing-banner">
        <span>QUALITY PRODUCTS. PROFESSIONAL EXPERTISE. PRACTICAL SUPPORT.</span>

        <h2>Growing Better Farming Outcomes Together.</h2>

        <p>
          Whether you are looking after crops or livestock, we are here to
          help you find dependable agricultural solutions and the support
          you need for your farm.
        </p>

        <Link to="/shop" className="closing-button">
          Shop With Lisha Agrivita →
        </Link>
      </section>

      {/* FOOTER ACCESS */}
      <footer
        style={{
          padding: '22px 6%',
          background: '#173d29',
          color: '#ffffff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <span style={{ fontSize: '13px' }}>
          © {new Date().getFullYear()} Lisha Agrivita. Grow. Protect. Thrive.
        </span>
      </footer>
    </main>
  )
}
