import { useEffect, useRef, useState } from 'react'

interface EditableArgProps {
  value: string
  /** false means it was not saved, and the text goes back */
  onSave: (value: string) => Promise<boolean>
  label: string
  maxLength?: number
}

/** A name edited where it is read: Enter or leaving the field saves, Esc undoes. */
export function EditableArg({ value, onSave, label, maxLength = 60 }: EditableArgProps) {
  const [draft, setDraft] = useState(value)
  const [saving, setSaving] = useState(false)
  const undo = useRef(false)

  useEffect(() => setDraft(value), [value])

  async function commit() {
    const next = draft.trim().replace(/\s+/g, ' ')
    if (undo.current || !next || next === value) {
      undo.current = false
      setDraft(value)
      return
    }
    setSaving(true)
    if (!(await onSave(next))) setDraft(value)
    setSaving(false)
  }

  return (
    <span className="pg-arg" data-long={draft.length > 15}>
      <span aria-hidden>{draft || ' '}</span>
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Escape') undo.current = true
          if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur()
        }}
        readOnly={saving}
        maxLength={maxLength}
        aria-label={label}
        title="Enter salva, Esc desfaz"
        autoComplete="off"
        spellCheck={false}
      />
    </span>
  )
}
