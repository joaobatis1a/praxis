import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import logoSrc from '../../../assets/logo-praxis-mark.svg'
import { Roll } from './Roll'

const ARGS = ['x', 'hoje', 'módulos', 'você']
const LINKS = [
  { href: '#hoje', label: 'hoje' },
  { href: '#modulos', label: 'módulos' },
  { href: '#voce', label: 'você' },
]

/** The logo is a function too: its argument is the section you are reading. */
export function Header({ arg }: { arg: string }) {
  const [enter, setEnter] = useState(false)
  const menu = useRef<HTMLDialogElement>(null)

  // "Entrar" shows up only when no other "Entrar" is on screen
  useEffect(() => {
    const buttons = [...document.querySelectorAll('[data-enter]')]
    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target)
        else visible.delete(e.target)
      }
      setEnter(visible.size === 0 && scrollY > innerHeight * 0.4)
    })
    buttons.forEach((b) => observer.observe(b))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <header className="fx-header">
        <a href="#topo" className="fx-logo" aria-label="Praxis, início">
          <img src={logoSrc} alt="" width={28} height={28} />
          <span aria-hidden>
            Praxis(
            <Roll words={ARGS} index={Math.max(0, ARGS.indexOf(arg))} />)
          </span>
        </a>
        <nav aria-label="Principal" className="fx-nav">
          {LINKS.slice(0, 2).map((l) => (
            <a key={l.href} href={l.href} aria-current={arg === l.label ? 'location' : undefined}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="fx-header-end">
          <Link to="/login" className="fx-enter-link" data-visible={enter}>
            Entrar
          </Link>
          <button type="button" className="fx-menu-button" aria-label="Abrir menu" onClick={() => menu.current?.showModal()}>
            <span />
            <span />
          </button>
        </div>
      </header>

      <dialog ref={menu} className="fx-menu" aria-label="Menu" data-lenis-prevent>
        <button type="button" onClick={() => menu.current?.close()}>
          Fechar
        </button>
        <nav aria-label="Seções">
          {LINKS.map((l, i) => (
            <a key={l.href} href={l.href} onClick={() => menu.current?.close()} style={{ '--n': i } as React.CSSProperties}>
              <span aria-hidden>Praxis(</span>
              {l.label}
              <span aria-hidden>)</span>
            </a>
          ))}
        </nav>
        <Link to="/login" className="fx-button">
          Entrar
        </Link>
      </dialog>
    </>
  )
}
