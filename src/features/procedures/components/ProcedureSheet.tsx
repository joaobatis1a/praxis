import { useEffect, useState, type CSSProperties } from 'react'
import { Steps } from '../../../components/page'
import { Button, FilePick, FilePreview, Modal, useToast } from '../../../components/ui'
import { formatLocalDate } from '../../../lib/formatDate'
import type { Procedure } from '../../../mocks/procedures'
import { useAuth } from '../../auth/AuthContext'
import { deleteAttachment, listAttachments, uploadAttachment, type ProcedureAttachment } from '../api'
import { inferFileKind } from '../fileKind'
import { canManageProcedure } from '../permissions'

const longDate: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }

interface ProcedureSheetProps {
  procedure: Procedure | null
  onClose: () => void
  onToggleStep: (procedureId: string, stepId: string) => void
  onToggleVideoWatched: (procedureId: string) => void
  onEdit: (procedure: Procedure) => void
  onDelete: (procedure: Procedure) => void
  onComplete: (procedure: Procedure) => void
}

export function ProcedureSheet({ procedure, onClose, onToggleStep, onToggleVideoWatched, onEdit, onDelete, onComplete }: ProcedureSheetProps) {
  const { user } = useAuth()
  // what was open stays on the sheet while it slides out
  const [shown, setShown] = useState(procedure)
  useEffect(() => {
    if (procedure) setShown(procedure)
  }, [procedure])
  const p = procedure ?? shown
  if (!p) return null

  const canManage = canManageProcedure(p, user)
  const total = p.steps.length
  const done = p.completedStepIds.length
  const allDone = total > 0 && done === total
  const fileKind = inferFileKind(p.videoName)
  const filePending = !!p.videoUrl && !p.videoWatched
  const canComplete = allDone && !filePending && !p.completed
  const missing = !allDone
    ? total - done === 1
      ? 'Falta marcar uma etapa para concluir.'
      : `Faltam ${total - done} etapas para concluir.`
    : filePending
      ? fileKind === 'video'
        ? 'Confirme que assistiu ao vídeo para concluir.'
        : 'Confirme que revisou o arquivo para concluir.'
      : null

  return (
    <Modal side open={!!procedure} onClose={onClose} label={p.title}>
      <h2 className="sheet-call">
        Procedimento(<i>{p.title}</i>)
      </h2>
      <p className="sheet-result" aria-live="polite">
        <i aria-hidden>=</i>{' '}
        {p.completed ? 'concluído' : `${done} de ${total} ${total === 1 ? 'etapa feita' : 'etapas feitas'}`}
        {p.status === 'rascunho' && ', em rascunho'}
      </p>
      <div aria-hidden className="sheet-line" style={{ '--p': total ? done / total : 0 } as CSSProperties} />
      <p className="sheet-facts">
        <span>{p.department}</span>
        {p.responsible && <span>{p.responsible}</span>}
        <span>{p.estimatedMinutes} minutos</span>
        <span>atualizado em {formatLocalDate(p.updatedAt, longDate)}</span>
      </p>
      {p.completed && (
        <p className="sheet-facts">
          <span>
            Concluído por <b>{p.completedBy}</b>
            {p.completedAt && ` em ${new Date(p.completedAt).toLocaleDateString('pt-BR', longDate)}`}
          </span>
        </p>
      )}

      <Steps steps={p.steps} done={p.completedStepIds} onToggle={(stepId) => onToggleStep(p.id, stepId)} />

      {p.videoUrl && (
        <>
          <h3>{fileKind === 'video' ? 'Vídeo do passo a passo' : 'Arquivo de apoio'}</h3>
          {fileKind === 'other' ? (
            <ul className="sheet-links">
              <li>
                <a href={p.videoUrl} download={p.videoName}>
                  {p.videoName}
                </a>
                <small>baixar</small>
              </li>
            </ul>
          ) : (
            <FilePreview kind={fileKind} url={p.videoUrl} name={p.videoName} />
          )}
          <Steps
            steps={[{ id: 'arquivo', text: fileKind === 'video' ? 'Já assisti a este vídeo' : 'Já revisei este arquivo' }]}
            done={p.videoWatched ? ['arquivo'] : []}
            onToggle={() => onToggleVideoWatched(p.id)}
          />
        </>
      )}

      {p.externalLinks && p.externalLinks.length > 0 && (
        <>
          <h3>Links</h3>
          <ul className="sheet-links">
            {p.externalLinks.map((link, i) => (
              <li key={i}>
                <a href={link.url} target="_blank" rel="noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      <Attachments key={p.id} procedureId={p.id} canManage={canManage} />

      <div className="sheet-foot">
        {!p.completed && missing && <p>{missing}</p>}
        {p.completed ? (
          <span />
        ) : (
          <Button disabled={!canComplete} onClick={() => onComplete(p)}>
            Concluir procedimento
          </Button>
        )}
        {canManage && (
          <div>
            <button type="button" className="pg-do" onClick={() => onEdit(p)}>
              Editar
            </button>
            <button type="button" className="pg-do" data-danger onClick={() => onDelete(p)}>
              Excluir
            </button>
          </div>
        )}
      </div>
    </Modal>
  )
}

function Attachments({ procedureId, canManage }: { procedureId: string; canManage: boolean }) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [attachments, setAttachments] = useState<ProcedureAttachment[]>([])
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    listAttachments(procedureId).then(setAttachments)
  }, [procedureId])

  async function handlePick(files: FileList) {
    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        const attachment = await uploadAttachment(procedureId, file, user?.name ?? 'Você')
        setAttachments((prev) => [attachment, ...prev])
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível enviar o arquivo.', 'error')
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(attachment: ProcedureAttachment) {
    try {
      await deleteAttachment(attachment.id)
      setAttachments((prev) => prev.filter((a) => a.id !== attachment.id))
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível remover o arquivo.', 'error')
    }
  }

  if (attachments.length === 0 && !canManage) return null

  return (
    <>
      <h3>Anexos</h3>
      {attachments.length > 0 && (
        <ul className="sheet-links">
          {attachments.map((a) => (
            <li key={a.id}>
              <a href={a.url} target="_blank" rel="noreferrer" download={a.name}>
                {a.name}
              </a>
              {canManage && (
                <button type="button" className="pg-do" data-danger onClick={() => handleDelete(a)} aria-label={`Remover ${a.name}`}>
                  Remover
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {canManage && (
        <FilePick multiple disabled={uploading} onPick={handlePick}>
          {uploading ? 'Enviando' : 'Anexar arquivo'}
        </FilePick>
      )}
    </>
  )
}
