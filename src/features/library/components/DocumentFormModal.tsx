import { useEffect, useState, type FormEvent } from 'react'
import { Button, ExternalLinksField, Field, FilePick, Input, Modal, PickedFile, type ExternalLinkValue } from '../../../components/ui'
import type { DocType } from '../../../mocks/library'

const UPLOADABLE_TYPES: DocType[] = ['video', 'image', 'pdf']

export function inferTypeFromFilename(filename: string): DocType {
  const ext = filename.split('.').pop()?.toLowerCase() ?? ''
  if (ext === 'pdf') return 'pdf'
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'sheet'
  if (['mp4', 'mov', 'avi', 'webm'].includes(ext)) return 'video'
  if (['png', 'jpg', 'jpeg', 'gif', 'svg'].includes(ext)) return 'image'
  return 'doc'
}

export function stripExtension(filename: string) {
  return filename.replace(/\.[^./]+$/, '')
}

export interface DocumentFormValues {
  title: string
  type: DocType
  fileName?: string
  file?: File
  externalLinks?: ExternalLinkValue[]
}

interface DocumentFormModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (values: DocumentFormValues) => Promise<void> | void
  /** creating only: picking 2+ files at once creates one document per file instead of a single one */
  onSubmitBatch?: (files: File[]) => Promise<void> | void
  folderLabel: string
  disabled?: boolean
  initialData?: DocumentFormValues
}

export function DocumentFormModal({ open, onClose, onSubmit, onSubmitBatch, folderLabel, disabled, initialData }: DocumentFormModalProps) {
  const isEditing = !!initialData
  const [title, setTitle] = useState('')
  const [type, setType] = useState<DocType>('doc')
  const [fileName, setFileName] = useState<string | null>(null)
  const [file, setFile] = useState<File | undefined>(undefined)
  const [batchMode, setBatchMode] = useState(false)
  const [batchFiles, setBatchFiles] = useState<File[]>([])
  const [externalLinks, setExternalLinks] = useState<ExternalLinkValue[]>([])
  const [saving, setSaving] = useState(false)

  // Driven by an explicit flag, not batchFiles.length > 1 — removing items down to just 1 left
  // must still show it as an (single-item) batch instead of silently falling back to the
  // single-file view, which had no file/fileName set and made that last item look deleted.
  const isBatch = !isEditing && batchMode

  useEffect(() => {
    if (open) {
      setTitle(initialData?.title ?? '')
      setType(initialData?.type ?? 'doc')
      setFileName(initialData?.fileName ?? null)
      setFile(undefined)
      setBatchMode(false)
      setBatchFiles([])
      setExternalLinks(initialData?.externalLinks ?? [])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialData])

  function handleFilesChange(picked: FileList) {
    const files = Array.from(picked)

    if (!isEditing && (batchMode || files.length > 1)) {
      setBatchMode(true)
      setBatchFiles((prev) => [...prev, ...files])
      setFileName(null)
      setFile(undefined)
      return
    }
    const first = files[0]
    setBatchMode(false)
    setBatchFiles([])
    setFileName(first.name)
    setFile(first)
    setType(inferTypeFromFilename(first.name))
    setTitle((current) => (isEditing ? current : current || stripExtension(first.name)))
  }

  function removeFile() {
    setFileName(null)
    setFile(undefined)
  }

  function removeBatchFile(index: number) {
    setBatchFiles((prev) => {
      const next = prev.filter((_, i) => i !== index)
      if (next.length === 0) setBatchMode(false)
      return next
    })
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (disabled) return
    setSaving(true)
    try {
      if (isBatch) {
        await onSubmitBatch?.(batchFiles)
      } else {
        const cleanLinks = externalLinks
          .filter((link) => link.url.trim())
          .map((link) => ({ label: link.label.trim() || 'Link', url: link.url.trim() }))
        await onSubmit({ title, type, fileName: fileName ?? undefined, file, externalLinks: cleanLinks })
      }
      onClose()
    } catch {
      // the parent already surfaced the error via toast — keep the modal open so the user can retry
    } finally {
      setSaving(false)
    }
  }

  const canPreviewInApp = UPLOADABLE_TYPES.includes(type)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar documento' : 'Novo documento'}
      description={isEditing ? undefined : `Em ${folderLabel}`}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <Field
          label={isEditing ? 'Arquivo (opcional, para substituir)' : 'Arquivos'}
          hint={
            isBatch
              ? 'Cada arquivo vira um documento, com o nome do arquivo como título.'
              : !fileName
                ? undefined
                : canPreviewInApp
                  ? 'Dá para ver este arquivo aqui dentro.'
                  : 'Este tipo não abre aqui dentro: fica só o nome. Para abrir o conteúdo, coloque um link externo.'
          }
        >
          {isBatch ? (
            <>
              {batchFiles.map((f, i) => (
                <PickedFile key={`${f.name}-${i}`} name={f.name} onRemove={() => removeBatchFile(i)} />
              ))}
              <FilePick multiple onPick={handleFilesChange}>
                Escolher mais arquivos
              </FilePick>
            </>
          ) : fileName ? (
            <PickedFile name={fileName} onRemove={removeFile} />
          ) : (
            <FilePick multiple={!isEditing} onPick={handleFilesChange}>
              {isEditing ? 'Escolher um arquivo' : 'Escolher um ou mais arquivos'}
            </FilePick>
          )}
        </Field>

        {!isBatch && (
          <>
            <Input required label="Título" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Manual de Integração" />
            <ExternalLinksField value={externalLinks} onChange={setExternalLinks} />
          </>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving || disabled || (isBatch && batchFiles.length === 0)}>
            {saving
              ? 'Salvando...'
              : isBatch
                ? `Criar ${batchFiles.length} documento${batchFiles.length === 1 ? '' : 's'}`
                : isEditing
                  ? 'Salvar alterações'
                  : 'Criar documento'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
