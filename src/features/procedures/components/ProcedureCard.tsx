import { Award, ClipboardList, Clock, FileText, Image, Pencil, Trash2, UserCheck, Video } from 'lucide-react'
import { Badge, Card, ProgressBar } from '../../../components/ui'
import { cn } from '../../../lib/cn'
import type { Procedure } from '../../../mocks/procedures'
import { inferFileKind } from '../fileKind'

interface ProcedureCardProps {
  procedure: Procedure
  canManage: boolean
  onOpen: () => void
  onEdit: () => void
  onDelete: () => void
}

export function ProcedureCard({ procedure, canManage, onOpen, onEdit, onDelete }: ProcedureCardProps) {
  const total = procedure.steps.length
  const done = procedure.completedStepIds.length
  const progress = total > 0 ? Math.round((done / total) * 100) : 0
  const isCompleted = procedure.completed
  const fileKind = procedure.videoUrl ? inferFileKind(procedure.videoName) : null
  const fileLabel = fileKind === 'video' ? 'Vídeo' : fileKind === 'image' ? 'Imagem' : fileKind === 'pdf' ? 'PDF' : 'Arquivo'
  const FileIcon = fileKind === 'video' ? Video : fileKind === 'image' ? Image : FileText

  return (
    <Card
      className={cn(
        'group flex flex-col',
        isCompleted && 'border border-amber-400/50 bg-amber-400/[0.04] shadow-[0_0_0_1px_rgba(251,191,36,0.25),0_12px_28px_-14px_rgba(217,119,6,0.35)]',
      )}
    >
      <div className="flex items-start justify-between">
        <div
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-md bg-surface text-primary transition-transform duration-300 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-6',
            isCompleted && 'bg-amber-400/15 text-amber-500 dark:text-amber-400',
          )}
        >
          {isCompleted ? <Award size={20} /> : <ClipboardList size={20} />}
        </div>
        {canManage && (
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Editar ${procedure.title}`}
              className="rounded-md p-1.5 text-text-muted opacity-50 transition-all hover:bg-surface-hover hover:text-primary hover:opacity-100 group-hover:opacity-100"
            >
              <Pencil size={16} />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Excluir ${procedure.title}`}
              className="rounded-md p-1.5 text-text-muted opacity-50 transition-all hover:bg-error-bg hover:text-error hover:opacity-100 group-hover:opacity-100"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </div>

      <button type="button" onClick={onOpen} className="mt-3 text-left">
        <p className="text-sm font-semibold text-text-primary transition-colors group-hover:text-primary">
          {procedure.title}
        </p>
      </button>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <Badge variant="neutral">{procedure.department}</Badge>
        <Badge variant={procedure.status === 'publicado' ? 'success' : 'warning'}>
          {procedure.status === 'publicado' ? 'Publicado' : 'Rascunho'}
        </Badge>
        {fileKind && (
          <Badge variant="primary">
            <FileIcon size={11} />
            {fileLabel}
          </Badge>
        )}
        {isCompleted && (
          <Badge className="border-amber-400/40 bg-amber-400/15 text-amber-700 dark:text-amber-300">
            <Award size={11} />
            Concluído
          </Badge>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
        <span className="flex min-w-0 items-start gap-1">
          <UserCheck size={12} className="mt-0.5 shrink-0" />
          <span className="min-w-0 break-words">{procedure.responsible}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1">
          <Clock size={12} />
          {procedure.estimatedMinutes} min
        </span>
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>
            {done}/{total} etapas concluídas
          </span>
          <span>{progress}%</span>
        </div>
        <ProgressBar value={progress} className="mt-1.5" />
      </div>
    </Card>
  )
}
