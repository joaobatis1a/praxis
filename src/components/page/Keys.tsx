import type { ReactNode } from 'react'
import { Roll } from '../../features/landing/fx/Roll'

export function Keys({ children, size }: { children: ReactNode; size?: 'small' }) {
  return (
    <ul className="pg-keys" data-size={size}>
      {children}
    </ul>
  )
}

interface KeyProps {
  label: string
  about: string
  on: boolean
  /** [off, on] */
  words: [string, string]
  disabled?: boolean
  onChange: (on: boolean) => void
}

/** A switch without the switch: the word gets its colour when it is on. */
export function Key({ label, about, on, words, disabled, onChange }: KeyProps) {
  return (
    <li>
      <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}>
        <b>{label}</b>
        <span aria-hidden className="pg-state">
          <Roll words={words} index={on ? 1 : 0} />
        </span>
        <span>{about}</span>
      </button>
    </li>
  )
}
