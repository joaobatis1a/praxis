import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, Reorder, useDragControls } from 'framer-motion'
import { GripVertical } from 'lucide-react'
import { Button, ExternalLinksField, Field, FilePick, Input, Modal, PickedFile, Select, type ExternalLinkValue } from '../../../components/ui'
import { listDepartments } from '../../departments/api'
import type { ProcedureStatus } from '../../../mocks/procedures'

const statusOptions = [
  { value: 'publicado', label: 'Publicado' },
  { value: 'rascunho', label: 'Rascunho' },
]

export interface ProcedureStepValue {
  /** present when editing a step that already exists in the DB — omit for a newly added step */
  id?: string
  text: string
}

export interface ProcedureFormValues {
  title: string
  department: string
  responsible: string
  status: ProcedureStatus
  estimatedMinutes: number
  steps: ProcedureStepValue[]
  videoUrl?: string
  videoName?: string
  /** only set when the user picks a new file in this session — absent means "keep existing video" on edit */
  videoFile?: File
  externalLinks?: ExternalLinkValue[]
}

/** local-only identity for React/drag-reorder — never sent to the server */
interface StepItem {
  key: string
  id?: string
  text: string
}

function makeStepItem(step?: ProcedureStepValue): StepItem {
  return { key: crypto.randomUUID(), id: step?.id, text: step?.text ?? '' }
}

interface ProcedureFormModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (values: ProcedureFormValues) => Promise<void> | void
  initialData?: ProcedureFormValues
}

const emptyForm: ProcedureFormValues = {
  title: '',
  department: '',
  responsible: '',
  status: 'rascunho',
  estimatedMinutes: 10,
  steps: [],
  videoUrl: undefined,
  videoName: undefined,
  externalLinks: [],
}

export function ProcedureFormModal({ open, onClose, onSubmit, initialData }: ProcedureFormModalProps) {
  const isEditing = !!initialData
  const [form, setForm] = useState<ProcedureFormValues>(emptyForm)
  const [stepItems, setStepItems] = useState<StepItem[]>([makeStepItem()])
  // bumped every time the modal opens for a (new) session — keying the steps list on this
  // forces a clean remount instead of AnimatePresence cross-fading the old default row with
  // the freshly-reset one, which briefly produced two overlapping "Etapa 1" inputs
  const [stepsSessionId, setStepsSessionId] = useState(0)
  const [newStep, setNewStep] = useState<string>() // gets the cursor as soon as it appears
  const [saving, setSaving] = useState(false)
  const [departmentOptions, setDepartmentOptions] = useState<{ value: string; label: string }[]>([])
  const createdObjectUrl = useRef<string | null>(null)

  useEffect(() => {
    if (!open) return
    setForm(initialData ?? emptyForm)
    const initialSteps = initialData?.steps ?? []
    setStepItems(initialSteps.length > 0 ? initialSteps.map(makeStepItem) : [makeStepItem()])
    setStepsSessionId((n) => n + 1)
  }, [open, initialData])

  useEffect(() => {
    if (!open) return
    listDepartments().then((data) => {
      const options = data.map((d) => ({ value: d, label: d }))
      setDepartmentOptions(options)
      setForm((prev) => (prev.department ? prev : { ...prev, department: options[0]?.value ?? '' }))
    })
  }, [open])

  useEffect(() => {
    return () => {
      if (createdObjectUrl.current) URL.revokeObjectURL(createdObjectUrl.current)
    }
  }, [])

  function handleVideoChange(file: File | undefined) {
    if (!file) return
    if (createdObjectUrl.current) URL.revokeObjectURL(createdObjectUrl.current)
    const url = URL.createObjectURL(file)
    createdObjectUrl.current = url
    setForm((prev) => ({ ...prev, videoUrl: url, videoName: file.name, videoFile: file }))
  }

  function removeVideo() {
    if (createdObjectUrl.current) URL.revokeObjectURL(createdObjectUrl.current)
    createdObjectUrl.current = null
    setForm((prev) => ({ ...prev, videoUrl: undefined, videoName: undefined, videoFile: undefined }))
  }

  function updateStep(key: string, text: string) {
    setStepItems((prev) => prev.map((s) => (s.key === key ? { ...s, text } : s)))
  }

  function addStep() {
    const item = makeStepItem()
    setNewStep(item.key)
    setStepItems((prev) => [...prev, item])
  }

  function removeStep(key: string) {
    setStepItems((prev) => prev.filter((s) => s.key !== key))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const steps = stepItems
      .map((s) => ({ id: s.id, text: s.text.trim() }))
      .filter((s) => s.text)
    if (!form.title.trim() || steps.length === 0) return
    setSaving(true)
    try {
      const cleanLinks = (form.externalLinks ?? [])
        .filter((link) => link.url.trim())
        .map((link) => ({ label: link.label.trim() || 'Link', url: link.url.trim() }))
      await onSubmit({
        ...form,
        title: form.title.trim(),
        responsible: form.responsible.trim(),
        steps,
        externalLinks: cleanLinks,
      })
      onClose()
    } catch {
      // the parent already surfaced the error via toast — keep the modal open so the user can retry
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar procedimento' : 'Novo procedimento'}
      className="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input required label="Título" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Abertura de chamado" />

        <div className="grid grid-cols-2 gap-x-6 gap-y-6">
          <Field label="Departamento">
            <Select
              value={form.department}
              onChange={(v) => setForm({ ...form, department: v })}
              options={departmentOptions}
              triggerClassName="w-full"
              aria-label="Departamento"
            />
          </Field>
          <Field label="Status">
            <Select
              value={form.status}
              onChange={(v) => setForm({ ...form, status: v as ProcedureStatus })}
              options={statusOptions}
              triggerClassName="w-full"
              aria-label="Status"
            />
          </Field>
          <Input label="Responsável" value={form.responsible} onChange={(e) => setForm({ ...form, responsible: e.target.value })} placeholder="Time de Suporte" />
          <Input
            type="number"
            min={1}
            label="Duração em minutos"
            value={form.estimatedMinutes}
            onChange={(e) => setForm({ ...form, estimatedMinutes: Number(e.target.value) })}
            onFocus={(e) => e.target.select()}
          />
        </div>

        <Field label="Etapas, na ordem">
          <Reorder.Group key={stepsSessionId} axis="y" values={stepItems} onReorder={setStepItems}>
            <AnimatePresence initial={false}>
              {stepItems.map((item, i) => (
                <StepRow
                  key={item.key}
                  item={item}
                  position={i + 1}
                  autoFocus={item.key === newStep}
                  onChange={(text) => updateStep(item.key, text)}
                  onEnter={addStep}
                  onRemove={() => removeStep(item.key)}
                  removeDisabled={stepItems.length === 1}
                />
              ))}
            </AnimatePresence>
          </Reorder.Group>
          <button type="button" onClick={addStep} className="pg-do self-start">
            Adicionar etapa
          </button>
        </Field>

        <Field label="Arquivo de apoio (opcional)" hint={form.videoName ? 'Vídeo, imagem e PDF abrem dentro do procedimento. Outros tipos ficam para baixar.' : undefined}>
          {form.videoName ? <PickedFile name={form.videoName} onRemove={removeVideo} /> : <FilePick onPick={(files) => handleVideoChange(files[0])}>Escolher um arquivo</FilePick>}
        </Field>

        <ExternalLinksField value={form.externalLinks ?? []} onChange={(links) => setForm({ ...form, externalLinks: links })} />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Criar procedimento'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

interface StepRowProps {
  item: StepItem
  position: number
  autoFocus: boolean
  onChange: (text: string) => void
  onEnter: () => void
  onRemove: () => void
  removeDisabled: boolean
}

function StepRow({ item, position, autoFocus, onChange, onEnter, onRemove, removeDisabled }: StepRowProps) {
  const dragControls = useDragControls()

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={dragControls}
      layout="position"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center gap-2 bg-background"
    >
      <button
        type="button"
        onPointerDown={(e) => dragControls.start(e)}
        aria-label={`Arrastar a etapa ${position}`}
        className="-ml-1 shrink-0 cursor-grab touch-none py-3 text-text-muted transition-colors hover:text-primary active:cursor-grabbing"
      >
        <GripVertical size={18} />
      </button>
      <span aria-hidden className="w-5 shrink-0 text-lg font-semibold tabular-nums text-text-muted">
        {position}
      </span>
      <input
        required
        autoFocus={autoFocus}
        value={item.text}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          e.preventDefault()
          if (item.text.trim()) onEnter()
        }}
        aria-label={`Etapa ${position}`}
        className="field min-w-0 flex-1"
      />
      <button type="button" onClick={onRemove} disabled={removeDisabled} aria-label={`Remover a etapa ${position}`} className="pg-do" data-danger>
        Remover
      </button>
    </Reorder.Item>
  )
}
