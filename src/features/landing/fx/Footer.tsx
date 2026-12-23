import { useState } from 'react'
import { Link } from 'react-router-dom'
import { isSupabase } from '../../../lib/dataSource'
import { SALES_WHATSAPP_URL } from '../../../lib/salesContact'
import { Roll } from './Roll'

const LINKS = [
  { arg: 'hoje', href: '#hoje' },
  { arg: 'módulos', href: '#modulos' },
  { arg: 'termos', href: '/termos' },
  { arg: 'privacidade', href: '/privacidade' },
  ...(isSupabase
    ? [
        { arg: 'criar conta', href: '/signup' },
        { arg: 'conversar', href: SALES_WHATSAPP_URL },
      ]
    : []),
  { arg: 'topo', href: '#topo' },
]
const WORDS = ['x', ...LINKS.map((l) => l.arg)]

/** The links are the possible arguments: pointing at one fills in the giant logo. */
export function Footer() {
  const [index, setIndex] = useState(0)
  return (
    <footer data-tone="night" data-arg="x" className="fx-footer fx-wrap">
      <p aria-hidden className="fx-footer-call">
        Praxis(
        <Roll words={WORDS} index={index} className="fx-blue" />)
      </p>
      <nav aria-label="Rodapé" className="fx-quiet" onMouseLeave={() => setIndex(0)}>
        {LINKS.map(({ arg, href }, i) => {
          const events = { onMouseEnter: () => setIndex(i + 1), onFocus: () => setIndex(i + 1), onBlur: () => setIndex(0) }
          if (href.startsWith('/'))
            return (
              <Link key={arg} to={href} {...events}>
                {arg}
              </Link>
            )
          return (
            <a key={arg} href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} {...events}>
              {arg}
            </a>
          )
        })}
      </nav>
      <p className="fx-footer-line fx-quiet">Da ação à execução. © {new Date().getFullYear()} Praxis</p>
    </footer>
  )
}
