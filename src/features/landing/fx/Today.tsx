import { useRef } from 'react'
import { useInView } from 'framer-motion'

const LINES = [
  ['Memória', 'férias', 'quem sabia, saiu'],
  ['Planilha', 'final v3', 'qual delas?'],
  ['Bilhete', 'turno da noite', 'sumiu'],
  ['Grupo', 'dúvida', 'mensagens demais'],
]

function Line({ line: [name, arg, result] }: { line: string[] }) {
  const ref = useRef<HTMLLIElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -22% 0px' })
  return (
    <li ref={ref} data-seen={seen}>
      <span className="fx-today-call">
        {name}(<i>{arg}</i>)
      </span>
      <span className="fx-today-result">
        <span>=</span> {result}
      </span>
    </li>
  )
}

/** The same notation, applied to how things are done without the system. */
export function Today() {
  return (
    <section id="hoje" data-tone="night" data-arg="hoje" className="fx-today fx-wrap" aria-labelledby="hoje-titulo">
      <h2 id="hoje-titulo">Hoje a conta não fecha.</h2>
      <ul>
        {LINES.map((line) => (
          <Line key={line[0]} line={line} />
        ))}
      </ul>
    </section>
  )
}
