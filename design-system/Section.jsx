export default function Section({ title, note, children }) {
  return (
    <section className="spec-section">
      <div>
        <h2 className="ds-h2">{title}</h2>
        <p className="ds-muted">{note}</p>
      </div>
      {children}
    </section>
  )
}
