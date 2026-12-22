import { Link } from 'react-router-dom'
import './About.css'

const focusAreas = [
  {
    number: '01',
    title: 'Crop Production',
    description:
      'Agricultural inputs including seeds, fertilizers, crop nutrition and crop protection products to support productive farming.',
    image: '/images/company/image3.jpeg',
  },
  {
    number: '02',
    title: 'Livestock Solutions',
    description:
      'Animal health products, feeds, supplements, vitamins and minerals to support livestock health and management.',
    image: '/images/company/image7.jpeg',
  },
  {
    number: '03',
    title: 'Professional Farm Support',
    description:
      'Practical recommendations, professional consultations and farm support tailored to individual farmer needs.',
    image: '/images/company/image4.jpeg',
  },
]

export default function About() {
  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-eyebrow">GET TO KNOW US</span>
          <h1>Helping Farmers Grow with Confidence.</h1>
          <p>
            Lisha Agrovita Agrovet is a professional agrovet and farm solutions
            business focused on providing quality agricultural inputs,
            livestock products and practical support to farmers.
          </p>

          <Link to="/shop" className="about-primary-button">
            Explore Our Products →
          </Link>
        </div>

        <div className="about-hero-image">
          <img
            src="/images/company/image5.jpeg"
            alt="Agricultural landscape"
          />
        </div>
      </section>

      <section className="about-story">
        <div className="about-story-image">
          <img
            src="/images/company/image3.jpeg"
            alt="Lisha Agrovita Agrovet products and agricultural supplies"
            loading="lazy"
          />
        </div>

        <div className="about-story-content">
          <span className="about-eyebrow">WHO WE ARE</span>
          <h2>More Than an Agrovet.</h2>
          <p>
            We are a farmer-focused agricultural enterprise bringing
            together quality products and professional knowledge to
            support better farming decisions.
          </p>
          <p>
            We understand that every farm has different needs. That is
            why we aim to provide dependable solutions and practical
            guidance that help farmers improve productivity and achieve
            better farm outcomes.
          </p>
          <p>
            Our approach is built around lasting relationships with
            farmers — supporting them both at the agrovet shop and on
            the farm.
          </p>
        </div>
      </section>

      <section className="about-focus">
        <div className="about-section-heading">
          <span className="about-eyebrow">WHAT WE OFFER</span>
          <h2>Supporting Agriculture and Livestock.</h2>
          <p>
            Our solutions bring together essential farm products and
            practical knowledge for different farming needs.
          </p>
        </div>

        <div className="about-focus-grid">
          {focusAreas.map((area) => (
            <article className="about-focus-card" key={area.number}>
              <div className="about-focus-image">
                <img src={area.image} alt={area.title} loading="lazy" />
              </div>
              <div className="about-focus-content">
                <span>{area.number}</span>
                <h3>{area.title}</h3>
                <p>{area.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="about-support">
        <div className="about-support-content">
          <span className="about-eyebrow">OUR APPROACH</span>
          <h2>The Right Products. The Right Knowledge.</h2>
          <p>
            We believe that the right product works best when supported
            by the right knowledge. Our professional support is designed
            to help farmers make informed decisions about their crops
            and livestock.
          </p>

          <ul>
            <li>Professional advice and consultations</li>
            <li>Farm visits and on-farm assessments</li>
            <li>Crop and livestock management support</li>
            <li>Farmer education and ongoing engagement</li>
          </ul>

          <Link to="/services" className="about-text-link">
            Discover our services →
          </Link>
        </div>

        <div className="about-support-image">
          <img
            src="/images/company/image10.jpeg"
            alt="Livestock farming"
            loading="lazy"
          />
        </div>
      </section>

      <section className="about-promise">
        <span className="about-eyebrow">THE LISHA PROMISE</span>
        <h2>Quality Products. Professional Expertise. Practical Support.</h2>
        <p>
          We are committed to building dependable relationships with
          farmers and providing solutions that support their farming journey.
        </p>
        <Link to="/contact" className="about-promise-button">
          Get in Touch →
        </Link>
      </section>
    </main>
  )
}
