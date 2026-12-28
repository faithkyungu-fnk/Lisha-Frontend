// The id comes from the title, so the list at the top of the page can link here.
// "Form fields" becomes "form-fields".
export default function Section({ title, note, children }) {
  return (
    <section
      className="spec-section"
      id={title.toLowerCase().replace(/[^a-z]+/g, '-')}
    >
      <div>
        <h2 className="ds-h2">{title}</h2>
        <p className="ds-muted">{note}</p>
      </div>
      {children}
    </section>
  )
}
