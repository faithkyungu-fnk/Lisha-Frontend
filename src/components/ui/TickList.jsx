// A list of what is included, with brush-painted ticks.
export default function TickList({ items }) {
  return (
    <ul className="ds-ticks">
      {items.map((item) => (
        <li key={item}>
          <svg viewBox="0 0 32 28" aria-hidden="true">
            <path d="M3 15 L12 24 L29 4" />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  )
}
