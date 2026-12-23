import type { CSSProperties, ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { initialsOf } from '../../lib/initials'

const ease = [0.22, 1, 0.36, 1] as const

interface RowsProps {
  children: ReactNode
  label?: string
  /** widths of the facts, so they line up from row to row on wide screens (every row must then give all of them) */
  cols?: string
}

export function Rows({ children, label, cols }: RowsProps) {
  return (
    <ul className="pg-rows" aria-label={label} data-cols={!!cols} style={{ '--cols': cols } as CSSProperties}>
      <AnimatePresence mode="popLayout" initial>
        {children}
      </AnimatePresence>
    </ul>
  )
}

export interface RowAction {
  label: string
  /** the full sentence, for who cannot see which row it is in */
  about?: string
  onClick: () => void
  danger?: boolean
}

interface RowProps {
  index: number
  title: ReactNode
  /** a second, smaller line under the title */
  sub?: ReactNode
  face?: { name: string; avatarUrl?: string | null }
  onOpen?: () => void
  openLabel?: string
  facts?: ReactNode
  /** they take the place of the facts while the row is pointed at; on touch they live in what the row opens */
  actions?: RowAction[]
  /** 0 to 1: how much of the line under the row is painted */
  progress?: number
  quiet?: boolean
  /** on touch, keep the actions in sight: nothing this row opens has them */
  keepActions?: boolean
  ref?: React.Ref<HTMLLIElement>
}

export function Row({ index, title, sub, face, onOpen, openLabel, facts, actions, progress, quiet, keepActions, ref }: RowProps) {
  const heading = (
    <>
      {face && <Face {...face} />}
      <span className="pg-row-title">
        <span>{title}</span>
        {sub && <small>{sub}</small>}
      </span>
    </>
  )
  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease, delay: Math.min(index, 9) * 0.035 } }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ layout: { duration: 0.5, ease } }}
      className="pg-row"
      data-quiet={quiet}
      data-keep={keepActions}
    >
      {onOpen ? (
        <button type="button" className="pg-row-open" onClick={onOpen} aria-label={openLabel}>
          {heading}
        </button>
      ) : (
        <div className="flex min-w-0 items-center gap-4">{heading}</div>
      )}
      <div className="pg-row-side">
        {facts && <div className="pg-row-facts">{facts}</div>}
        {actions && actions.length > 0 && (
          <div className="pg-row-acts">
            {actions.map((a) => (
              <button key={a.label} type="button" className="pg-do" data-danger={a.danger} aria-label={a.about} onClick={a.onClick}>
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <span aria-hidden className="pg-row-line" style={{ '--p': progress ?? 0 } as CSSProperties} />
    </motion.li>
  )
}

export function Face({ name, avatarUrl }: { name: string; avatarUrl?: string | null }) {
  return (
    <span aria-hidden className="pg-face">
      {avatarUrl ? <img src={avatarUrl} alt="" /> : initialsOf(name)}
    </span>
  )
}

const WAIT = ['46%', '34%', '58%', '40%', '52%', '30%']

export function RowsWaiting({ rows = 6 }: { rows?: number }) {
  return (
    <ul className="pg-rows pg-wait" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} style={{ '--w': WAIT[i % WAIT.length], '--n': i } as CSSProperties} />
      ))}
    </ul>
  )
}
