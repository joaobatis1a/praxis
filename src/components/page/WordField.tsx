import { useState } from 'react'

interface WordFieldProps {
  initial?: string
  placeholder?: string
  label: string
  onSubmit: (name: string) => void
  onCancel: () => void
}

/** A word being written: Enter or leaving it saves, Esc gives up. */
export function WordField({ initial = '', placeholder = '', label, onSubmit, onCancel }: WordFieldProps) {
  const [value, setValue] = useState(initial)

  function finish(keep: boolean) {
    const name = value.trim()
    if (keep && name && name !== initial) onSubmit(name)
    else onCancel()
  }

  return (
    <span className="pg-word-new">
      <span aria-hidden>{value || placeholder}</span>
      <input
        autoFocus
        value={value}
        placeholder={placeholder}
        aria-label={label}
        maxLength={50}
        onChange={(e) => setValue(e.target.value)}
        onFocus={(e) => e.target.select()}
        onBlur={() => finish(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') finish(false)
        }}
      />
    </span>
  )
}
