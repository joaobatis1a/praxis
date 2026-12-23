import type { ReactNode } from 'react'

export interface WordOption<T> {
  value: T
  label: string
  count?: number
}

interface WordsProps<T> {
  label: string
  options: WordOption<T>[]
  value: T | null
  onChange: (value: T) => void
  size?: 'sub' | 'big'
  children?: ReactNode
}

/** A filter written as words: the chosen one is inside the parentheses. */
export function Words<T extends string | null>({ label, options, value, onChange, size, children }: WordsProps<T>) {
  return (
    <div role="group" aria-label={label} className="pg-words" data-size={size}>
      {options.map((o) => (
        <button key={o.value ?? 'todos'} type="button" className="pg-word" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
          {o.count ? <sup>{o.count}</sup> : null}
        </button>
      ))}
      {children}
    </div>
  )
}
