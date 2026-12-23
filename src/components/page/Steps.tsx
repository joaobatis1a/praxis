interface Step {
  id: string
  text: string
}

/** The steps of a procedure in order; each one is painted when it is done. */
export function Steps({ steps, done, onToggle }: { steps: Step[]; done: string[]; onToggle: (id: string) => void }) {
  return (
    <ol className="pg-steps">
      {steps.map((step) => {
        const checked = done.includes(step.id)
        return (
          <li key={step.id}>
            <button type="button" role="checkbox" aria-checked={checked} onClick={() => onToggle(step.id)}>
              <b>
                {/* the word joiner keeps "e-mail" on one line */}
                <span>{step.text.replace(/e-mail/gi, (m) => m.replace('-', '-\u2060'))}</span>
              </b>
              <span aria-hidden>{checked ? 'feito' : 'marcar'}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
