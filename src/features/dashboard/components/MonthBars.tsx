import { useState, type CSSProperties } from 'react'
import { Count } from '../../../components/page'
import { Roll } from '../../landing/fx/Roll'

interface MonthBarsProps {
  data: { month: string; name: string; progresso: number }[]
}

/** Completions per month. Pointing at a month puts it inside the call, and the result follows. */
export function MonthBars({ data }: MonthBarsProps) {
  const [at, setAt] = useState(data.length - 1)
  const top = Math.max(1, ...data.map((d) => d.progresso))
  const value = data[at]?.progresso ?? 0
  const [names] = useState(() => data.map((d) => d.name))

  return (
    <section className="pg-part" onMouseLeave={() => setAt(data.length - 1)}>
      <h2 className="pg-part-title">
        Concluídos(
        <i>
          <Roll words={names} index={at} />
        </i>
        ){' '}
        <em>
          = <Count value={value} /> {value === 1 ? 'procedimento' : 'procedimentos'}
        </em>
      </h2>
      <div role="group" aria-label="Procedimentos concluídos por mês" className="bars">
        {data.map((d, i) => (
          <button
            key={d.name}
            type="button"
            aria-pressed={i === at}
            aria-label={`${d.name}: ${d.progresso} ${d.progresso === 1 ? 'concluído' : 'concluídos'}`}
            onMouseEnter={() => setAt(i)}
            onFocus={() => setAt(i)}
            onClick={() => setAt(i)}
            style={{ '--h': d.progresso / top, '--n': i } as CSSProperties}
          >
            <b>{d.progresso}</b>
            <span />
            <small>{d.month.toLowerCase()}</small>
          </button>
        ))}
      </div>
    </section>
  )
}
