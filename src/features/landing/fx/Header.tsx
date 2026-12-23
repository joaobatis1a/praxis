import { useEffect, useRef, useState } from 'react'
import { GoLink } from '../../../components/ui/GoLink'
import { LogoMark } from '../../../components/ui/LogoMark'
import { Roll } from './Roll'
import { anchorOf, LOGO_ARGS, MODULE_NAMES } from './sections'

const LINKS = [
  { href: '#hoje', label: 'hoje' },
  { href: '#modulos', label: 'módulos' },
  { href: '#voce', label: 'você' },
]

/** The logo is a function too: its argument is the section you are reading. So is "Módulos": pointing at it,
 * or reaching that part of the page, opens the parentheses and the five modules come out in the bar. */
export function Header({ arg }: { arg: string }) {
  const [enter, setEnter] = useState(false)
  const menu = useRef<HTMLDialogElement>(null)
  const inModules = arg === 'módulos' || MODULE_NAMES.some((m) => anchorOf(m) === arg)
  const here = (name: string) => (arg === name ? 'location' : undefined)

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
          <LogoMark size={30} />
          <span aria-hidden>
            Praxis(
            <Roll words={LOGO_ARGS} index={Math.max(0, LOGO_ARGS.indexOf(arg))} />)
          </span>
        </a>
        <nav aria-label="Principal" className="fx-nav">
          <a href="#hoje" aria-current={here('hoje')}>
            Hoje
          </a>
          <div className="fx-nav-modules" data-open={inModules}>
            <a href="#modulos" aria-current={here('módulos')}>
              Módulos
            </a>
            <div className="fx-nav-args">
              <div>
                <span aria-hidden>(</span>
                {MODULE_NAMES.map((m, i) => (
                  <a key={m} href={`#${anchorOf(m)}`} aria-current={here(anchorOf(m))} style={{ '--n': i } as React.CSSProperties}>
                    {m}
                  </a>
                ))}
                <span aria-hidden>)</span>
              </div>
            </div>
          </div>
        </nav>
        <div className="fx-header-end">
          <GoLink to="/login" className="fx-enter-link" data-visible={enter}>
            Entrar
          </GoLink>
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
            <div key={l.href} style={{ '--n': i } as React.CSSProperties}>
              <a href={l.href} onClick={() => menu.current?.close()}>
                <span aria-hidden>Praxis(</span>
                {l.label}
                <span aria-hidden>)</span>
              </a>
              {l.label === 'módulos' && (
                <div className="fx-menu-modules">
                  {MODULE_NAMES.map((m) => (
                    <a key={m} href={`#${anchorOf(m)}`} onClick={() => menu.current?.close()} aria-current={here(anchorOf(m))}>
                      {m}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        <GoLink to="/login" className="fx-button">
          Entrar
        </GoLink>
      </dialog>
    </>
  )
}
