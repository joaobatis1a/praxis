import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Role } from '../../auth/types'
import { navItems } from '../../dashboard/navigation'
import { Roll } from '../../landing/fx/Roll'

const inMenuOrder = [...navItems.filter((i) => !i.manage), ...navItems.filter((i) => i.manage)]

/** Every screen of the system as a word: the open ones are links, and the line below says what each one holds. */
export function ScreensYouOpen({ role }: { role: Role }) {
  const total = `${inMenuOrder.filter((i) => i.roles.includes(role)).length} de ${inMenuOrder.length} telas`
  const [line, setLine] = useState(total)
  const lines = useMemo(() => {
    const about = inMenuOrder.map((i) => (i.roles.includes(role) ? i.about : closedTo(i.roles)))
    return [...new Set([total, ...about])]
  }, [role, total])

  return (
    <section className="pf-screens" aria-labelledby="telas-titulo">
      <h2 id="telas-titulo">O que você acessa</h2>
      <ul onMouseLeave={() => setLine(total)}>
        {inMenuOrder.map((item) => {
          const open = item.roles.includes(role)
          const text = open ? item.about : closedTo(item.roles)
          const point = { onMouseEnter: () => setLine(text), onFocus: () => setLine(text), onBlur: () => setLine(total) }
          return (
            <li key={item.to}>
              {open ? (
                <Link to={item.to} {...point}>
                  {item.label}
                </Link>
              ) : (
                <span {...point}>
                  {item.label}
                  <span className="sr-only"> (fechada para o seu cargo)</span>
                </span>
              )}
            </li>
          )
        })}
      </ul>
      <p>
        <i aria-hidden>=</i> <Roll words={lines} index={Math.max(0, lines.indexOf(line))} />
      </p>
    </section>
  )
}

function closedTo(roles: Role[]) {
  return roles.includes('gestor') ? 'só proprietário e gestor abrem' : 'só o proprietário abre'
}
