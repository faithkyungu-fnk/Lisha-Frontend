// Nothing here, or something went wrong. Say what, then what to do next.
// art: a drawing from public/brand.
// problem: true when something went wrong, so it is read aloud at once.
// actions: the buttons.
export default function ShelfMessage({ title, art, problem, actions, children }) {
  return (
    <div className="ds-message" role={problem ? 'alert' : undefined}>
      <div>
        <div className="ds-stand">
          <img src={art} alt="" />
        </div>
        <div className="ds-plank" />
      </div>
      <div className="ds-message-words">
        <h2 className="ds-h2">{title}</h2>
        <p>{children}</p>
        <div className="ds-button-row">{actions}</div>
      </div>
    </div>
  )
}
