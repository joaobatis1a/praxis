import { useEffect, useState, type CSSProperties } from 'react'
import { Modal } from '../../../components/ui'
import { shortDate } from '../../../lib/formatDate'
import type { ProcedureCompletion } from '../../../mocks/procedureCompletions'
import type { Procedure } from '../../../mocks/procedures'
import type { TeamMember } from '../../../mocks/teamMembers'
import { roleNameOf } from '../../auth/roleName'

interface PersonSheetProps {
  member: TeamMember | null
  isSelf: boolean
  procedures: Procedure[]
  completions: ProcedureCompletion[]
  onClose: () => void
  onEdit: (member: TeamMember) => void
  onToggleStatus: (member: TeamMember) => void
  onDelete: (member: TeamMember) => void
}

/** A person and how far they are in the procedures of their department. */
export function PersonSheet({ member, isSelf, procedures, completions, onClose, onEdit, onToggleStatus, onDelete }: PersonSheetProps) {
  // who was open stays on the sheet while it slides out
  const [shown, setShown] = useState(member)
  useEffect(() => {
    if (member) setShown(member)
  }, [member])
  const m = member ?? shown
  if (!m) return null

  const finished = completions.filter((c) => c.userId === m.id).sort((a, b) => b.completedAt.localeCompare(a.completedAt))
  const finishedIds = new Set(finished.map((c) => c.procedureId))
  const ofDepartment = procedures.filter((p) => p.department === m.department)
  const pending = ofDepartment.filter((p) => !finishedIds.has(p.id))
  const total = ofDepartment.length
  const done = total - pending.length

  return (
    <Modal side open={!!member} onClose={onClose} label={m.name}>
      <h2 className="sheet-call">
        Praxis(<i>{m.name}</i>)
      </h2>
      <p className="sheet-result">
        <i aria-hidden>=</i> {roleNameOf(m).toLowerCase()}, {m.department}
        {m.status === 'inativo' && ', inativo'}
      </p>
      <div aria-hidden className="sheet-line" style={{ '--p': total ? done / total : 0 } as CSSProperties} />
      <p className="sheet-facts">
        <span>
          <b>
            {done} de {total}
          </b>{' '}
          {total === 1 ? 'procedimento' : 'procedimentos'} do setor
        </span>
        <span>{m.email}</span>
      </p>

      <h3>Concluídos</h3>
      {finished.length === 0 ? (
        <p className="mt-2 text-lg text-text-muted">Nenhum ainda.</p>
      ) : (
        <ul className="sheet-links">
          {finished.map((c) => (
            <li key={c.id}>
              <span>{c.procedureTitle}</span>
              <small>{shortDate(c.completedAt.slice(0, 10))}</small>
            </li>
          ))}
        </ul>
      )}

      <h3>Pendentes no setor</h3>
      {pending.length === 0 ? (
        <p className="mt-2 text-lg text-text-muted">Nada pendente.</p>
      ) : (
        <ul className="sheet-links">
          {pending.map((p) => (
            <li key={p.id}>
              <span>{p.title}</span>
              <small>{p.status === 'rascunho' ? 'rascunho' : `${p.completedStepIds.length} de ${p.steps.length} etapas no geral`}</small>
            </li>
          ))}
        </ul>
      )}

      {!isSelf && (
        <div className="sheet-foot">
          <div>
            <button type="button" className="pg-do" onClick={() => onEdit(m)}>
              Editar
            </button>
            <button type="button" className="pg-do" onClick={() => onToggleStatus(m)}>
              {m.status === 'ativo' ? 'Desativar' : 'Ativar'}
            </button>
          </div>
          <button type="button" className="pg-do" data-danger onClick={() => onDelete(m)}>
            Excluir da equipe
          </button>
        </div>
      )}
    </Modal>
  )
}
