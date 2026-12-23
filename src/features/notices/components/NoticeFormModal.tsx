import { useEffect, useState, type FormEvent } from 'react'
import { Button, Field, Modal, Select, Textarea } from '../../../components/ui'
import type { NoticeRecipientType } from '../../../mocks/notices'
import type { TeamMember } from '../../../mocks/teamMembers'
import { listDepartments } from '../../departments/api'
import { listProcedures } from '../../procedures/api'
import { listUsers } from '../../users/api'
import { RecipientPicker, type Recipient } from './RecipientPicker'

export interface NoticeFormRecipient {
  recipientType: NoticeRecipientType
  recipientId: string
  recipientLabel: string
}

export interface NoticeFormValues {
  procedureId: string
  procedureTitle: string
  description: string
  recipients: NoticeFormRecipient[]
}

interface NoticeFormModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (values: NoticeFormValues) => Promise<void> | void
  currentUserId: string
}

export function NoticeFormModal({ open, onClose, onSubmit, currentUserId }: NoticeFormModalProps) {
  const [procedureOptions, setProcedureOptions] = useState<{ value: string; label: string }[]>([])
  const [procedureId, setProcedureId] = useState('')
  const [description, setDescription] = useState('')
  const [recipients, setRecipients] = useState<Recipient[]>([])
  const [saving, setSaving] = useState(false)
  const [members, setMembers] = useState<TeamMember[]>([])
  const [departments, setDepartments] = useState<string[]>([])

  const memberOptions = members.filter((m) => m.id !== currentUserId && m.status === 'ativo')

  useEffect(() => {
    if (!open) return
    listProcedures().then((data) => {
      const options = data.map((p) => ({ value: p.id, label: p.title }))
      setProcedureOptions(options)
      setProcedureId(options[0]?.value ?? '')
    })
    listUsers().then(setMembers)
    listDepartments().then(setDepartments)
    setDescription('')
    setRecipients([])
  }, [open])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!procedureId || !description.trim() || recipients.length === 0) return
    const procedureTitle = procedureOptions.find((p) => p.value === procedureId)?.label ?? ''
    setSaving(true)
    try {
      await onSubmit({
        procedureId,
        procedureTitle,
        description: description.trim(),
        recipients: recipients.map((r) => ({ recipientType: r.type, recipientId: r.id, recipientLabel: r.label })),
      })
      onClose()
    } catch {
      // the parent already surfaced the error via toast — keep the modal open so the user can retry
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Novo aviso" description="Para quem continua de onde você parou." className="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <Field label="Procedimento">
          <Select value={procedureId} onChange={setProcedureId} options={procedureOptions} triggerClassName="w-full" aria-label="Procedimento" />
        </Field>
        <Textarea
          required
          label="Onde você parou"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Confirmei os dados no sistema, falta registrar a solicitação."
          rows={3}
        />
        <Field label="Para quem">
          <RecipientPicker members={memberOptions} departments={departments} value={recipients} onChange={setRecipients} />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving || recipients.length === 0 || !description.trim()}>
            {saving ? 'Enviando...' : 'Enviar aviso'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
