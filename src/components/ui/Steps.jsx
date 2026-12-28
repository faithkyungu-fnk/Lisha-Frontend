import EarTag from './EarTag'

// Steps in order, numbered with ear tags. steps: [{ title, text }]
export default function Steps({ steps }) {
  return (
    <ol className="ds-steps">
      {steps.map((step, index) => (
        <li key={step.title}>
          <EarTag>{index + 1}</EarTag>
          <h3 className="ds-h3">{step.title}</h3>
          <p>{step.text}</p>
        </li>
      ))}
    </ol>
  )
}
