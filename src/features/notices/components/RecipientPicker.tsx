import { useState } from 'react'
import type { TeamMember } from '../../../mocks/teamMembers'

export interface Recipient {
  type: 'user' | 'department'
  id: string
  label: string
}

interface RecipientPickerProps {
  members: TeamMember[]
  departments: string[]
  value: Recipient[]
  onChange: (value: Recipient[]) => void
}

/** One line finds people and departments; who was chosen comes first, each one a click away from leaving. */
export function RecipientPicker({ members, departments, value, onChange }: RecipientPickerProps) {
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()

  const everyone = [
    ...members.map((m) => ({ type: 'user' as const, id: m.id, label: m.name, about: m.department })),
    ...departments.map((d) => ({ type: 'department' as const, id: d, label: d, about: 'todo o setor' })),
  ]
  const isChosen = (r: Recipient) => value.some((v) => v.type === r.type && v.id === r.id)
  const found = everyone.filter((r) => !q || r.label.toLowerCase().includes(q) || r.about.toLowerCase().includes(q))

  function toggle({ type, id, label }: Recipient) {
    onChange(isChosen({ type, id, label }) ? value.filter((v) => !(v.type === type && v.id === id)) : [...value, { type, id, label }])
  }

  return (
    <div>
      <p aria-live="polite" className="min-h-8 text-xl font-semibold leading-snug tracking-[-0.035em] text-primary">
        {value.length === 0 ? <span className="font-normal text-text-muted">Escolha abaixo pessoas ou setores</span> : value.map((r) => r.label).join(', ')}
      </p>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          e.preventDefault()
          if (q && found[0]) {
            toggle(found[0])
            setSearch('')
          }
        }}
        placeholder="Buscar pessoa ou setor"
        aria-label="Buscar pessoa ou setor"
        className="field"
      />
      <ul className="max-h-60 overflow-y-auto">
        {found.map((r) => {
          const chosen = isChosen(r)
          return (
            <li key={`${r.type}-${r.id}`} className="border-b border-border">
              <button
                type="button"
                role="checkbox"
                aria-checked={chosen}
                onClick={() => toggle(r)}
                className="flex w-full items-baseline justify-between gap-4 py-2 pr-2 text-left text-lg font-semibold tracking-[-0.03em] text-text-primary transition-colors hover:text-primary aria-checked:text-primary"
              >
                {chosen ? `(${r.label})` : r.label}
                <span className="text-base font-normal tracking-normal text-text-muted">{r.about}</span>
              </button>
            </li>
          )
        })}
        {found.length === 0 && <li className="py-3 text-text-muted">Ninguém com esse nome.</li>}
      </ul>
    </div>
  )
}
