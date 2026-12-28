// Pick one from a short list, such as a product category.
// options: [{ id, name, count }]. count can be left out.
export default function Choices({ label, options, chosen, onChoose }) {
  return (
    <ul className="ds-choices" aria-label={label}>
      {options.map((option) => (
        <li key={option.id}>
          <button
            type="button"
            className="ds-choice"
            aria-pressed={option.id === chosen}
            onClick={() => onChoose(option.id)}
          >
            {option.name} {option.count}
          </button>
        </li>
      ))}
    </ul>
  )
}
