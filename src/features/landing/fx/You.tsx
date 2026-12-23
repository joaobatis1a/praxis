import { useState } from 'react'
import { useGo } from '../../../lib/useGo'

/** The visitor becomes the argument. The name never leaves the page. */
export function You() {
  const [name, setName] = useState('')
  const go = useGo()
  const first = name.trim().split(/\s+/)[0]
  return (
    <section id="voce" data-tone="blue" data-arg="você" className="fx-you fx-wrap" aria-labelledby="voce-titulo">
      <h2 id="voce-titulo" className="sr-only">
        Entre na demonstração
      </h2>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          go('/login')
        }}
      >
        <div className="fx-you-call">
          <span aria-hidden>Praxis(</span>
          <span className="fx-field">
            {/* the hidden copy gives the field the width of what was typed */}
            <span aria-hidden>{name || 'seu nome'}</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={14}
              placeholder="seu nome"
              aria-label="Seu nome"
              autoComplete="off"
              spellCheck={false}
            />
          </span>
          <span aria-hidden>)</span>
        </div>
        <p className="fx-you-result" aria-live="polite">
          <span aria-hidden>=</span> {first ? `pode entrar, ${first}.` : 'pode entrar.'}
        </p>
        <div className="fx-you-foot">
          <button type="submit" className="fx-button" data-enter>
            Entrar
          </button>
          <p className="fx-quiet">Escolha entre proprietária, gestor e colaboradora. Os dados são de exemplo.</p>
        </div>
      </form>
    </section>
  )
}
