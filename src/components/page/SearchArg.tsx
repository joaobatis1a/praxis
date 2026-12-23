import { useEffect, useRef } from 'react'

interface SearchArgProps {
  value: string
  onChange: (value: string) => void
  /** what is being shown while nothing is typed */
  scope?: string
  label: string
}

/** The search is the argument of the call. "/" goes to it from anywhere on the page, Esc clears it. */
export function SearchArg({ value, onChange, scope = 'buscar', label }: SearchArgProps) {
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || target.closest('input, textarea, [contenteditable]')) return
      if (document.querySelector('[role="dialog"]')) return
      e.preventDefault()
      input.current?.focus()
      input.current?.select()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <span className="pg-arg">
      {/* the hidden copy gives the field the width of what it shows */}
      <span aria-hidden>{value || scope}</span>
      <input
        ref={input}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key !== 'Escape') return
          onChange('')
          e.currentTarget.blur()
        }}
        placeholder={scope}
        aria-label={label}
        maxLength={60}
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
      />
    </span>
  )
}
