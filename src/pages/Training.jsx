import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPublicTrainingResource, getPublicTrainingResources } from '../services/trainingService'
import './Training.css'

const WHATSAPP_NUMBER = '254704158848'
const RESOURCES_PER_PAGE = 6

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

const resourceCategories = [
  'Crop Production',
  'Poultry Management',
  'Livestock Management',
  'Soil Health & Crop Protection',
  'Farm Planning & Records',
  'Practical Farm Demonstrations',
]

const resourceTypeLabels = {
  ARTICLE: 'Article',
  VIDEO: 'Video',
  PDF: 'PDF document',
  LINK: 'External resource',
}

function formatPublishedDate(value) {
  if (!value) return ''

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function TrainingResourceCard({ resource, onReadArticle, loadingArticle }) {
  const isArticle = resource.content_type === 'ARTICLE'
  const publishedDate = formatPublishedDate(resource.published_at)

  return (
    <article className="training-resource-card">
      <div className="training-resource-meta">
        <span className="training-resource-category">{resource.category}</span>
        <span className="training-resource-type">
          {resourceTypeLabels[resource.content_type] || 'Learning resource'}
        </span>
      </div>

      <h3>{resource.title}</h3>
      <p className="training-resource-summary">{resource.summary}</p>

      <div className="training-resource-footer">
        {publishedDate ? (
          <time dateTime={resource.published_at}>{publishedDate}</time>
        ) : (
          <span />
        )}

        {isArticle ? (
          <button
            type="button"
            className="training-resource-link"
            onClick={() => onReadArticle(resource.id)}
            disabled={loadingArticle === resource.id}
          >
            {loadingArticle === resource.id ? 'Loading…' : 'Read article'}
          </button>
        ) : (
          <a
            className="training-resource-link"
            href={resource.resource_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open resource <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </article>
  )
}

function Training() {
  const [resources, setResources] = useState([])
  const [pagination, setPagination] = useState(null)
  const [resourceCategory, setResourceCategory] = useState('')
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)
  const [loadingResources, setLoadingResources] = useState(true)
  const [resourceError, setResourceError] = useState('')

  const handleRefresh = useCallback(() => {
    const params = new URLSearchParams()
    if (resourceCategory) params.set('category', resourceCategory)
    params.set('page', String(page))
    params.set('per_page', String(RESOURCES_PER_PAGE))

    return getMemoizedGetCall(`/training/resources?${params.toString()}`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    })().then(response => {
      setResources((response?.items || []))
      setPagination((response?.pagination || null))
      setResourceError('')
      setLoadingResources(false)
    }).catch(error => {
      setResourceError(
        error.message || 'Learning resources could not be loaded right now.'
      )
      setLoadingResources(false)
    })
  }, [page, resourceCategory])
  const [loadingArticle, setLoadingArticle] = useState(null)
  const [selectedArticle, setSelectedArticle] = useState(null)
  const [articleError, setArticleError] = useState('')

  useEffect(() => {
    let active = true

    async function loadResources() {
      setLoadingResources(true)
      setResourceError('')

      try {
        const result = await getPublicTrainingResources({
          page,
          perPage: RESOURCES_PER_PAGE,
          category: resourceCategory,
        })

        if (!active) return

        setResources(result.items)
        setPagination(result.pagination)
      } catch (error) {
        if (!active) return

        setResources([])
        setPagination(null)
        setResourceError(
          error.message || 'Learning resources could not be loaded right now.'
        )
      } finally {
        if (active) setLoadingResources(false)
      }
    }

    loadResources()

    return () => {
      active = false
    }
  }, [page, resourceCategory, refreshKey])

  useEffect(() => {
    if (!selectedArticle) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSelectedArticle(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedArticle])

  async function handleReadArticle(resourceId) {
    setLoadingArticle(resourceId)
    setArticleError('')
    setSelectedArticle(null)

    try {
      const article = await getPublicTrainingResource(resourceId)
      setSelectedArticle(article)
    } catch (error) {
      setArticleError(
        error.message || 'This article could not be opened. Please try again.'
      )
    } finally {
      setLoadingArticle(null)
    }
  }

  function handleCategoryChange(event) {
    setResourceCategory(event.target.value)
    setPage(1)
  }

  const totalPages = pagination?.total_pages || 1

  const whatsappMessage =
    'Hello Lisha Agrovita Agrovet, I would like to enquire about farmer training and available sessions.'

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
            with Lisha Agrovita Agrovet.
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

      <section className="training-resources-section">
        <div className="training-section-heading">
          <div>
            <span className="training-eyebrow">FARMER LEARNING LIBRARY</span>
            <h2>Explore learning resources</h2>
          </div>
          <p>
            Browse practical articles, videos, guides and other resources
            published by Lisha Agrovita Agrovet.
          </p>
        </div>

        <div className="training-resource-toolbar">
          <label htmlFor="training-resource-category">
            Filter by training area
          </label>
          <select
            id="training-resource-category"
            value={resourceCategory}
            onChange={handleCategoryChange}
          >
            <option value="">All training areas</option>
            {resourceCategories.map((category) => (
              <option value={category} key={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {loadingResources ? (
          <p className="training-resource-state" role="status">
            Loading learning resources…
          </p>
        ) : resourceError ? (
          <div className="training-resource-state training-resource-error" role="alert">
            <p>{resourceError}</p>
            <button
              type="button"
              className="training-resource-retry"
              onClick={handleRefresh}
            >
              Try again
            </button>
          </div>
        ) : resources.length === 0 ? (
          <div className="training-resource-state">
            <h3>No published resources yet</h3>
            <p>
              There are currently no learning resources in this category.
              Please check again later or contact us about available training.
            </p>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="training-resource-link"
            >
              Enquire about training
            </a>
          </div>
        ) : (
          <>
            <div className="training-resources-grid">
              {resources.map((resource) => (
                <TrainingResourceCard
                  key={resource.id}
                  resource={resource}
                  onReadArticle={handleReadArticle}
                  loadingArticle={loadingArticle}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="training-resource-pagination" aria-label="Learning resource pages">
                <button
                  type="button"
                  onClick={() => setPage(currentPage => Math.max(1, currentPage - 1))}
                  disabled={page <= 1}
                >
                  Previous
                </button>
                <span>
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage(currentPage => Math.min(totalPages, currentPage + 1))}
                  disabled={page >= totalPages}
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </section>

      {articleError && (
        <div className="training-article-error" role="alert">
          <p>{articleError}</p>
          <button type="button" onClick={() => setArticleError('')}>
            Dismiss
          </button>
        </div>
      )}

      {selectedArticle && (
        <div
          className="training-article-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedArticle(null)
          }}
        >
          <article
            className="training-article-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="training-article-title"
          >
            <button
              type="button"
              className="training-article-close"
              onClick={() => setSelectedArticle(null)}
              aria-label="Close article"
            >
              ×
            </button>
            <span className="training-eyebrow">{selectedArticle.category}</span>
            <h2 id="training-article-title">{selectedArticle.title}</h2>
            <p className="training-article-summary">{selectedArticle.summary}</p>
            {selectedArticle.published_at && (
              <time dateTime={selectedArticle.published_at}>
                Published {formatPublishedDate(selectedArticle.published_at)}
              </time>
            )}
            <div className="training-article-content">
              {selectedArticle.content}
            </div>
          </article>
        </div>
      )}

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
          Get in touch with Lisha Agrovita Agrovet and tell us what you would
          like to learn. We would be happy to hear from you.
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
