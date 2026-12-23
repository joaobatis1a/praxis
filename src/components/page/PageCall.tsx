import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import './page.css'

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('pg', className)}>{children}</div>
}

interface PageCallProps {
  /** the screen's name, which is also the page title */
  name: string
  /** what goes inside the parentheses: plain text or a field */
  arg: ReactNode
  /** what came back; choices that narrow it can sit in the same line */
  children?: ReactNode
  actions?: ReactNode
  /** closes the parentheses for a moment, after something was saved */
  saved?: boolean
  onSavedEnd?: () => void
}

/** Screen(argument) = result. The title of every page inside the system. */
export function PageCall({ name, arg, children, actions, saved, onSavedEnd }: PageCallProps) {
  return (
    <header className="pg-top">
      <div className="pg-call" data-saved={saved} onAnimationEnd={(e) => e.animationName === 'pg-close' && onSavedEnd?.()}>
        <h1>{name}</h1>
        <span aria-hidden className="pg-open">
          (
        </span>
        {typeof arg === 'string' ? <i>{arg}</i> : arg}
        <span aria-hidden className="pg-shut">
          )
        </span>
      </div>
      {(children || actions) && (
        <div className="pg-under">
          <div className="pg-result">
            <i aria-hidden>=</i>
            {children}
          </div>
          {actions && <div className="pg-actions">{actions}</div>}
        </div>
      )}
    </header>
  )
}

interface PartProps {
  title: ReactNode
  children: ReactNode
  className?: string
}

/** A part of the page, opened by a smaller call. */
export function Part({ title, children, className }: PartProps) {
  return (
    <section className={cn('pg-part', className)}>
      <h2 className="pg-part-title">{title}</h2>
      {children}
    </section>
  )
}
