
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './FAQ.css'

const WHATSAPP_NUMBER = '254704158848'

const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Broadways+Hotel%2C+Tala%2C+Machakos+County%2C+Kenya'

const faqGroups = [
  {
    category: 'Products',
    questions: [
      {
        question: 'What products does Lisha Agrivita sell?',
        answer:
          'We provide agricultural inputs and farm supplies, including seeds, fertilizers, crop protection products, animal feeds, livestock health products and farm equipment.',
      },
      {
        question: 'Do you stock feeds for different animals?',
        answer:
          'Yes. Our product range includes poultry, dairy, beef, sheep, Dorper and goat feeds, among other livestock supplies.',
      },
      {
        question: 'How can I know which product is suitable for my farm?',
        answer:
          'Contact our team or visit the shop for guidance. We can help you identify products suited to your crops, livestock and farming needs.',
      },
      {
        question: 'Are your products sourced from reliable suppliers?',
        answer:
          'We aim to provide quality agricultural products from reliable sources. Contact us if you would like more information about a particular product.',
      },
    ],
  },
  {
    category: 'Veterinary & Farm Support',
    questions: [
      {
        question: 'Do you offer veterinary services?',
        answer:
          'We provide veterinary and animal health support. Contact us to discuss your livestock needs and arrange assistance.',
      },
      {
        question: 'Can you visit my farm?',
        answer:
          'Yes. Farm visits and assessments can be arranged depending on your location and the support required. Contact us to discuss arrangements.',
      },
      {
        question: 'Can you help with crop pests and diseases?',
        answer:
          'Yes. We can help you understand crop protection options and identify suitable products and practical approaches for your farming needs.',
      },
    ],
  },
  {
    category: 'Training',
    questions: [
      {
        question: 'Do you provide farmer training?',
        answer:
          'Yes. Our training areas include crop production, poultry management, livestock management, soil health, crop protection and farm planning.',
      },
      {
        question: 'How can I join a training session?',
        answer:
          'Contact us through WhatsApp or our Contact page to enquire about upcoming training sessions and registration.',
      },
    ],
  },
  {
    category: 'Orders & Payments',
    questions: [
      {
        question: 'What payment methods do you accept?',
        answer:
          'We accept cash and M-Pesa payments. Please confirm the available payment arrangements when placing your order.',
      },
      {
        question: 'Can I check whether a product is available before visiting?',
        answer:
          'Yes. Call or WhatsApp us with the product name, and our team can help you confirm availability.',
      },
      {
        question: 'Do you offer delivery?',
        answer:
          'Delivery arrangements depend on your location and attract a delivery charge. Contact us with your location so we can discuss the arrangements.',
      },
    ],
  },
  {
    category: 'Location & Opening Hours',
    questions: [
      {
        question: 'Where is Lisha Agrivita located?',
        answer:
          'We are located in Tala, Machakos County, along Thika–Kilimbogo Road, past Broadways Hotel. You can use Broadways Hotel as a nearby landmark on Google Maps.',
      },
      {
        question: 'What are your opening hours?',
        answer:
          'We are open Monday to Saturday, from 7:30 AM to 7:00 PM. We are closed on Sundays.',
      },
      {
        question: 'How can I get directions?',
        answer:
          'Open Google Maps and search for Broadways Hotel, Tala. Our shop is along Thika–Kilimbogo Road, past the hotel.',
      },
    ],
  },
]

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [openQuestion, setOpenQuestion] = useState(null)

  const categories = ['All', ...faqGroups.map((group) => group.category)]

  const filteredGroups = faqGroups
    .filter(
      (group) =>
        activeCategory === 'All' || group.category === activeCategory
    )
    .map((group) => ({
      ...group,
      questions: group.questions.filter((item) => {
        const term = search.toLowerCase()
        return (
          item.question.toLowerCase().includes(term) ||
          item.answer.toLowerCase().includes(term)
        )
      }),
    }))
    .filter((group) => group.questions.length > 0)

  return (
    <main className="faq-page">
      <section className="faq-hero">
        <div className="faq-hero-content">
          <span className="faq-eyebrow">HELP & INFORMATION</span>
          <h1>Frequently asked questions.</h1>
          <p>
            Find answers about our products, veterinary support, farmer
            training, orders and visiting our shop in Tala.
          </p>
        </div>
      </section>

      <section className="faq-content">
        <div className="faq-heading">
          <span className="faq-eyebrow">HOW CAN WE HELP?</span>
          <h2>Questions? We've got answers.</h2>
          <p>Search below or browse questions by category.</p>
        </div>

        <div className="faq-search">
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setOpenQuestion(null)
            }}
            placeholder="Search for an answer..."
            aria-label="Search frequently asked questions"
          />
        </div>

        <div className="faq-categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                activeCategory === category ? 'active' : ''
              }
              onClick={() => {
                setActiveCategory(category)
                setOpenQuestion(null)
              }}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="faq-list">
          {filteredGroups.length > 0 ? (
            filteredGroups.map((group) => (
              <section className="faq-group" key={group.category}>
                <h3>{group.category}</h3>

                {group.questions.map((item) => {
                  const questionId = `${group.category}-${item.question}`
                  const isOpen = openQuestion === questionId

                  return (
                    <article className="faq-item" key={item.question}>
                      <button
                        type="button"
                        className="faq-question"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenQuestion(isOpen ? null : questionId)
                        }
                      >
                        <span>{item.question}</span>
                        <span aria-hidden="true">
                          {isOpen ? '−' : '+'}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="faq-answer">
                          <p>{item.answer}</p>

                          {item.question === 'How can I get directions?' && (
                            <a
                              href={MAPS_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Find Broadways Hotel on Google Maps ↗
                            </a>
                          )}
                        </div>
                      )}
                    </article>
                  )
                })}
              </section>
            ))
          ) : (
            <div className="faq-empty">
              <h3>No matching questions found</h3>
              <p>
                Try another search term or contact our team for assistance.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="faq-cta">
        <span className="faq-eyebrow">STILL NEED HELP?</span>
        <h2>We're happy to help.</h2>
        <p>
          Talk to our team about your farm, products or any other enquiry.
        </p>

        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
            'Hello Lisha Agrivita, I have a question.'
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="faq-whatsapp-button"
        >
          Chat with us on WhatsApp
        </a>

        <Link to="/contact" className="faq-contact-link">
          Visit our Contact page
        </Link>
      </section>
    </main>
  )
}
