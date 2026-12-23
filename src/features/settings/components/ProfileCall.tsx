import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

interface ProfileCallProps {
  name: string
  /** absent when the name cannot be changed here; false means it was not saved */
  onRename?: (name: string) => Promise<boolean>
  /** what the call returns: the role and the department */
  children: ReactNode
}

/** Praxis(person) = role. The name is edited right where it is read. */
export function ProfileCall({ name, onRename, children }: ProfileCallProps) {
  const [draft, setDraft] = useState(name)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const undo = useRef(false)

  useEffect(() => setDraft(name), [name])

  async function commit() {
    const next = draft.trim().replace(/\s+/g, ' ')
    if (undo.current || !next || next === name || !onRename) {
      undo.current = false
      setDraft(name)
      return
    }
    setSaving(true)
    const ok = await onRename(next)
    setSaving(false)
    setSaved(ok)
    if (!ok) setDraft(name)
  }

  return (
    <div
      className="pf-call"
      data-saved={saved}
      onAnimationEnd={(e) => e.animationName === 'pf-close' && setSaved(false)}
      style={{ '--len': Math.max(8, draft.length) } as CSSProperties}
    >
      <p aria-hidden>
        Praxis<span className="pf-open">(</span>
      </p>
      <p className="pf-arg">
        {onRename ? (
          <span className="pf-name">
            {/* the hidden copy gives the field the width of what was typed */}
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
              maxLength={40}
              aria-label="Seu nome"
              aria-describedby="nome-dica"
              autoComplete="name"
              spellCheck={false}
            />
          </span>
        ) : (
          <span>{name}</span>
        )}
      </p>
      <div className="pf-result">
        <span aria-hidden className="pf-shut">
          )
        </span>
        <div>
          <i aria-hidden>=</i> {children}
        </div>
      </div>
      {onRename && (
        <p id="nome-dica" className="pf-hint">
          Enter salva, Esc desfaz.
        </p>
      )}
    </div>
  )
}
