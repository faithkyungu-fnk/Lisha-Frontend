
import { Link } from 'react-router-dom'
import './Training.css'

const WHATSAPP_NUMBER = '254704158848'

const trainingTopics = [
  {
    number: '01',
    title: 'Crop Production',
    description:
      'Learn practical approaches to planning, planting and managing crops for healthier growth and better harvests.',
    topics: ['Crop planning', 'Planting practices', 'Coffee and maize management', 'Vegetable production'],
  },
  {
    number: '02',
    title: 'Poultry Management',
    description:
      'Build your knowledge of poultry care, feeding and everyday flock management.',
    topics: ['Poultry housing', 'Feeding and nutrition', 'Hygiene and biosecurity', 'Flock management'],
  },
  {
    number: '03',
    title: 'Livestock Management',
    description:
      'Explore practical ways to care for livestock and improve their general management.',
    topics: ['Dairy and beef management', 'Goat and sheep care', 'Animal nutrition', 'Basic animal health awareness'],
  },
  {
    number: '04',
    title: 'Soil Health & Crop Protection',
    description:
      'Understand how to maintain healthy soils and protect crops from common production challenges.',
    topics: ['Soil fertility', 'Fertilizer application', 'Pest identification', 'Responsible crop protection'],
  },
  {
    number: '05',
    title: 'Farm Planning & Records',
    description:
      'Develop simple habits that help you plan farm activities and keep track of your farm operations.',
    topics: ['Farm budgeting', 'Record keeping', 'Input planning', 'Farm activity tracking'],
  },
  {
    number: '06',
    title: 'Practical Farm Demonstrations',
    description:
      'Learn through practical demonstrations and discussions based on real farming activities.',
    topics: ['Hands-on demonstrations', 'Farm problem discussions', 'Practical guidance', 'Farmer knowledge sharing'],
  },
]

function Training() {
  const whatsappMessage =
    'Hello Lisha Agrivita, I would like to enquire about farmer training and available sessions.'

  const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    whatsappMessage
  )}`

  return (
    <main className="training-page">
      <section className="training-hero">
        <div className="training-hero-content">
          <span className="training-eyebrow">LEARN • PRACTISE • GROW</span>

          <h1>
            Better farming starts with <span>knowledge.</span>
          </h1>

          <p>
            Practical agricultural knowledge can make a real difference on
            your farm. Explore farmer education and training opportunities
            with Lisha Agrivita.
          </p>

          <div className="training-hero-actions">
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="training-button training-button-primary"
            >
              Enquire about training
            </a>

            <Link to="/contact" className="training-button training-button-light">
              Contact us
            </Link>
          </div>

          <div className="training-hero-note">
            <span className="training-note-dot"></span>
            Practical knowledge for everyday farming
          </div>
        </div>

        <div className="training-hero-image">
          <img
            src="/images/services/farmer-training.jpg"
            alt="Farmers taking part in an agricultural training session"
          />
          <div className="training-image-caption">
            <strong>Knowledge that grows with you.</strong>
            <span>Grow • Protect • Thrive</span>
          </div>
        </div>
      </section>

      <section className="training-intro">
        <span className="training-eyebrow">OUR APPROACH</span>
        <h2>Learning that connects to your farm</h2>
        <p>
          Farming comes with different challenges. Our training approach
          focuses on useful information, practical demonstrations and
          conversations that help farmers make informed decisions.
        </p>
      </section>

      <section className="training-topics-section">
        <div className="training-section-heading">
          <div>
            <span className="training-eyebrow">WHAT YOU CAN LEARN</span>
            <h2>Explore our training areas</h2>
          </div>
          <p>
            Whether you grow crops, keep poultry or manage livestock, there is
            always something new to learn.
          </p>
        </div>

        <div className="training-topics-grid">
          {trainingTopics.map((topic) => (
            <article className="training-topic-card" key={topic.number}>
              <span className="training-topic-number">{topic.number}</span>
              <h3>{topic.title}</h3>
              <p>{topic.description}</p>

              <ul>
                {topic.topics.map((item) => (
                  <li key={item}>
                    <span className="training-check">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="training-process">
        <div className="training-process-image">
          <img
            src="/images/services/farm-visits.jpg"
            alt="Practical agricultural guidance during a farm visit"
          />
        </div>

        <div className="training-process-content">
          <span className="training-eyebrow">HOW IT WORKS</span>
          <h2>Let's make learning practical.</h2>
          <p>
            Tell us what you farm and the areas where you would like more
            knowledge. We can discuss suitable training or practical
            learning opportunities.
          </p>

          <div className="training-steps">
            <div>
              <span>1</span>
              <p><strong>Get in touch</strong>Share your training interests with us.</p>
            </div>
            <div>
              <span>2</span>
              <p><strong>Discuss your needs</strong>Tell us about your farm and learning goals.</p>
            </div>
            <div>
              <span>3</span>
              <p><strong>Plan the next step</strong>Enquire about suitable sessions and arrangements.</p>
            </div>
          </div>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="training-button training-button-primary"
          >
            Talk to us on WhatsApp
          </a>
        </div>
      </section>

      <section className="training-final-cta">
        <span className="training-eyebrow">YOUR FARMING JOURNEY MATTERS</span>
        <h2>Ready to learn something new?</h2>
        <p>
          Get in touch with Lisha Agrivita and tell us what you would like to
          learn. We would be happy to hear from you.
        </p>
        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          className="training-button training-button-light"
        >
          Enquire about farmer training
        </a>
      </section>
    </main>
  )
}

export default Training
