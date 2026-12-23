import { useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { GoLink } from '../../../components/ui/GoLink'
import { useCycle } from './hooks'
import { Roll } from './Roll'

const CASES = [
  ['troca de turno', 'nada se perde'],
  ['primeiro dia', 'ninguém perdido'],
  ['férias', 'tudo continua'],
  ['dúvida', 'resposta certa'],
]
const ARGS = CASES.map((c) => c[0])
const RESULTS = CASES.map((c) => c[1])

/** A situation goes in, the result comes out. It runs by itself until someone picks one. */
export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const visible = useInView(ref, { amount: 0.4 })
  const [picked, setPicked] = useState(false)
  const [index, setIndex] = useCycle(CASES.length, 3600, visible, picked)

  return (
    <section ref={ref} id="topo" data-tone="night" data-arg="x" className="fx-hero fx-wrap">
      <h1>
        <span className="sr-only">Praxis: o que a equipe sabe, fica. Na troca de turno, nada se perde.</span>
        <span aria-hidden className="fx-equation">
          <span className="fx-call">
            <span>Praxis(</span>
            <span className="fx-arg">
              <Roll words={ARGS} index={index} className="fx-blue" />)
            </span>
          </span>
          <span className="fx-result">
            <span className="fx-equals">=</span>
            <Roll words={RESULTS} index={index} />
          </span>
        </span>
      </h1>
      <div className="fx-try fx-quiet" role="group" aria-label="Escolha uma situação">
        {ARGS.map((arg, i) => (
          <button
            key={arg}
            type="button"
            aria-pressed={i === index}
            onClick={() => {
              setPicked(true)
              setIndex(i)
            }}
          >
            {arg}
          </button>
        ))}
      </div>
      <div className="fx-hero-foot">
        <p className="fx-quiet">Documentos, procedimentos e avisos da empresa num só lugar. O que a equipe sabe, fica.</p>
        <GoLink to="/login" className="fx-button" data-enter>
          Entrar
        </GoLink>
      </div>
    </section>
  )
}
