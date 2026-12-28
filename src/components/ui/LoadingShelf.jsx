import EarTag from './EarTag'

const PLACES = [1, 2, 3, 4]

// Holds the space while products load, so the page does not jump.
export default function LoadingShelf() {
  return (
    <div role="status">
      <span className="ds-hidden">Loading products</span>
      <ul className="ds-shelf ds-shelf-loading" aria-hidden="true">
        {PLACES.map((place) => (
          <li key={place}>
            <div className="ds-stand" />
            <div className="ds-plank" />
            <EarTag />
            <span className="ds-line" />
          </li>
        ))}
      </ul>
    </div>
  )
}
