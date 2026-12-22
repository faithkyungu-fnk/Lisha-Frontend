
import { Link } from 'react-router-dom'
import './Services.css'

const services = [
  {
    number: '01',
    title: 'Veterinary & Animal Health',
    description:
      'Give your animals the attention they deserve. Get professional support with livestock health, disease prevention and responsible animal care.',
    image: '/images/services/veterinary-care.jpg',
    imageAlt: 'Veterinary professional examining a goat on a Kenyan farm',
    points: [
      'Livestock health guidance',
      'Vaccination and disease-prevention advice',
      'Animal care and management support',
    ],
    tag: 'Healthy animals, stronger farms',
  },
  {
    number: '02',
    title: 'Farm Visits & Assessments',
    description:
      'Sometimes the best way to understand a farming challenge is to see it first-hand. Get practical guidance based on your farm and its needs.',
    image: '/images/services/farm-visits.jpg',
    imageAlt: 'A Kenyan farmer inspecting maize growing on their farm',
    points: [
      'On-farm observation and assessment',
      'Identification of farming challenges',
      'Practical recommendations for improvement',
    ],
    tag: 'Advice where it matters most',
  },
  {
    number: '03',
    title: 'Crop & Livestock Management',
    description:
      'Make informed decisions throughout your farming journey, from crop establishment and protection to feeding and livestock management.',
    image: '/images/services/crop-management.jpg',
    imageAlt: 'A Kenyan coffee farmer tending coffee plants',
    points: [
      'Crop production and protection guidance',
      'Livestock feeding and management advice',
      'Practical support for better farm practices',
    ],
    tag: 'Better practices, better outcomes',
  },
  {
    number: '04',
    title: 'Farmer Training & Education',
    description:
      'Build your farming knowledge through practical learning, demonstrations and guidance that you can put to work on your own farm.',
    image: '/images/services/farmer-training.jpg',
    imageAlt: 'Kenyan farmers taking part in a field learning session',
    points: [
      'Practical farming demonstrations',
      'Crop and livestock management education',
      'Knowledge sharing for farmers and groups',
    ],
    tag: 'Learn together. Grow together.',
  },
]

function ServiceCard({ service, index }) {
  return (
    <article className={`service-card ${index % 2 ? 'reverse' : ''}`}>
      <div className="service-card-image">
        <img src={service.image} alt={service.imageAlt} loading="lazy" />
        <span className="service-number">{service.number}</span>
      </div>

      <div className="service-card-content">
        <span className="service-tag">{service.tag}</span>
        <h2>{service.title}</h2>
        <p className="service-description">{service.description}</p>

        <ul className="service-points">
          {service.points.map((point) => (
            <li key={point}>
              <span className="service-check" aria-hidden="true">✓</span>
              {point}
            </li>
          ))}
        </ul>

        <Link to="/contact" className="service-link">
          Enquire about this service <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  )
}

export default function Services() {
  return (
    <main className="services-page">
      <section className="services-hero">
        <div className="services-hero-content">
          <span className="services-eyebrow">NOURISH. GROW. THRIVE.</span>
          <h1>Practical support for every step of your farming journey.</h1>
          <p>
            From animal health to crop production, we help farmers make
            confident decisions with professional guidance and practical
            farm support.
          </p>
          <div className="services-hero-actions">
            <Link to="/contact" className="services-button primary">
              Talk to our team <span aria-hidden="true">→</span>
            </Link>
            <a href="#our-services" className="services-button secondary">
              Explore our services
            </a>
          </div>
          <div className="services-location">
            <span aria-hidden="true">⌖</span>
            Supporting farmers in Tala and surrounding areas
          </div>
        </div>

        <div className="services-hero-image">
          <img
            src="/images/services/farm-visits.jpg"
            alt="A farmer checking crops in a field in Kenya"
          />
          <div className="hero-image-note">
            <span className="hero-note-dot" />
            Rooted in practical farming
          </div>
        </div>
      </section>

      <section className="services-intro" id="our-services">
        <span className="services-eyebrow">HOW WE SUPPORT YOU</span>
        <h2>Good farming starts with the right support.</h2>
        <p>
          Every farm is different. We take time to understand your needs and
          provide guidance that makes sense for your animals, crops and goals.
        </p>
      </section>

      <section className="services-list" aria-label="Our services">
        {services.map((service, index) => (
          <ServiceCard key={service.number} service={service} index={index} />
        ))}
      </section>

      <section className="services-cta">
        <div>
          <span className="services-eyebrow">LET'S TALK ABOUT YOUR FARM</span>
          <h2>Have a farming challenge? Let's work through it together.</h2>
          <p>
            Get in touch with Lisha Agrovita Agrovet and tell us what kind of support
            you need.
          </p>
        </div>
        <Link to="/contact" className="services-button cta-button">
          Contact Lisha Agrovita Agrovet <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  )
}
