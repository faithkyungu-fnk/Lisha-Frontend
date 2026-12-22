
import { useState } from 'react'
import './Contact.css'

const WHATSAPP_NUMBER = '254704158848'

const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=P8P9%2B48R%2C+Tala%2C+Machakos+County%2C+Kenya'
const MAPS_EMBED_URL =
  'https://maps.google.com/maps?q=P8P9%2B48R%2C+Tala%2C+Machakos+County%2C+Kenya&t=&z=16&ie=UTF8&iwloc=&output=embed'

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    subject: 'General enquiry',
    message: '',
  })

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const message = [
      'Hello Lisha Agrovita Agrovet,',
      '',
      `My name is ${form.name}.`,
      `My phone number is ${form.phone}.`,
      `Enquiry: ${form.subject}.`,
      '',
      form.message,
    ].join('\n')

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    )
  }

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <div className="contact-hero-content">
          <span className="contact-eyebrow">WE ARE HERE TO HELP</span>
          <h1>Let's talk about your farm.</h1>
          <p>
            Have a question about a product, need farming advice or want to
            learn more about our services? Reach out to the Lisha Agrovita Agrovet team.
          </p>
          <a href="#contact-details" className="contact-primary-button">
            Get in touch <span aria-hidden="true">↓</span>
          </a>
        </div>

        <div className="contact-hero-decoration" aria-hidden="true">
          <div className="contact-decoration-circle">LA</div>
          <span>Nourish. Grow. Thrive.</span>
        </div>
      </section>

      <section className="contact-main" id="contact-details">
        <div className="contact-information">
          <span className="contact-eyebrow">CONTACT INFORMATION</span>
          <h2>We'd love to hear from you.</h2>
          <p className="contact-intro">
            Whether you're a farmer, livestock keeper or looking for quality
            agricultural supplies, we're happy to help.
          </p>

          <div className="contact-detail">
            <div className="contact-icon" aria-hidden="true">☎</div>
            <div>
              <h3>Call us</h3>
              <a href="tel:+254704158848">+254 704 158848</a>
              <span>Speak to our team directly.</span>
            </div>
          </div>

          <div className="contact-detail">
            <div className="contact-icon" aria-hidden="true">✉</div>
            <div>
              <h3>Email us</h3>
              <a href="mailto:lishaagrivita@gmail.com">
                lishaagrivita@gmail.com
              </a>
              <span>Send us your questions and enquiries.</span>
            </div>
          </div>

          <div className="contact-detail">
            <div className="contact-icon" aria-hidden="true">⌖</div>
            <div>
              <h3>Visit our shop</h3>
              <p>
                P8P9+48R, Tala, Machakos County, Kenya, along Kisukioni Road.
              </p>
              <a
                className="contact-directions"
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open location in Google Maps ↗
              </a>
              <span>
                Find us along Kisukioni Road in Tala, Machakos County.
              </span>
              <div
                style={{
                  marginTop: '14px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  border: '1px solid #d9e4da',
                }}
              >
                <iframe
                  title="Lisha Agrovita Agrovet location map"
                  src={MAPS_EMBED_URL}
                  width="100%"
                  height="240"
                  style={{ border: 0, display: 'block' }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>

          <div className="contact-hours">
            <span className="contact-eyebrow">WHEN WE ARE OPEN</span>
            <div className="hours-row">
              <span>Monday – Saturday</span>
              <strong>7:30 AM – 7:00 PM</strong>
            </div>
            <div className="hours-row">
              <span>Sunday</span>
              <strong>Closed</strong>
            </div>
          </div>

          <a
            className="contact-whatsapp-button"
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              'Hello Lisha Agrovita Agrovet, I would like to make an enquiry.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Chat with us on WhatsApp <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="contact-form-panel">
          <span className="contact-eyebrow">SEND US A MESSAGE</span>
          <h2>How can we help you?</h2>
          <p>
            Fill in the details below and continue to WhatsApp to send us
            your enquiry.
          </p>

          <form onSubmit={handleSubmit} className="contact-form">
            <label htmlFor="contact-name">Your name</label>
            <input
              id="contact-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your name"
              required
            />

            <label htmlFor="contact-phone">Phone number</label>
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="e.g. 07XX XXX XXX"
              required
            />

            <label htmlFor="contact-subject">
              What is your enquiry about?
            </label>
            <select
              id="contact-subject"
              name="subject"
              value={form.subject}
              onChange={handleChange}
            >
              <option>General enquiry</option>
              <option>Product enquiry</option>
              <option>Veterinary services</option>
              <option>Farm visit</option>
              <option>Farmer training</option>
              <option>Crop and livestock support</option>
              <option>Other</option>
            </select>

            <label htmlFor="contact-message">Your message</label>
            <textarea
              id="contact-message"
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Tell us how we can help..."
              rows="5"
              required
            />

            <button type="submit" className="contact-submit-button">
              Continue to WhatsApp <span aria-hidden="true">→</span>
            </button>

            <small>
              Your message will open in WhatsApp. You will still need to
              press Send there.
            </small>
          </form>
        </div>
      </section>

      <section className="contact-bottom">
        <span className="contact-eyebrow">LISHA AGROVITA AGROVET</span>
        <h2>Your farming journey matters to us.</h2>
        <p>Quality Products. Professional Expertise. Practical Support.</p>
      </section>
    </main>
  )
}
