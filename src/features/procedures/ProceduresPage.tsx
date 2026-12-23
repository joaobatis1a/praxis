import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import type { Procedure } from '../../mocks/procedures'
import { Counted, Page, PageCall, Row, Rows, RowsWaiting, SearchArg } from '../../components/page'
import { Button, ConfirmDialog, Select, useToast } from '../../components/ui'
import { isSupabase } from '../../lib/dataSource'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../auth/AuthContext'
import { listDepartments } from '../departments/api'
import {
  completeProcedure,
  createProcedure,
  deleteProcedure,
  listProcedures,
  rowToProcedure,
  toggleStep,
  toggleVideoWatched,
  updateProcedure,
  type ProcedureRow,
} from './api'
import { ProcedureFormModal, type ProcedureFormValues } from './components/ProcedureFormModal'
import { ProcedureSheet } from './components/ProcedureSheet'
import { canManageProcedure } from './permissions'

type FormState = { mode: 'create' } | { mode: 'edit'; procedure: Procedure } | null

const statusOptions = [
  { value: 'all', label: 'publicados e rascunhos' },
  { value: 'publicado', label: 'só publicados' },
  { value: 'rascunho', label: 'só rascunhos' },
]

export function ProceduresPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  /** the start page can send here with a filter on, or with a procedure to open */
  const asked = useLocation().state as { status?: string; open?: string } | null
  const [procedures, setProcedures] = useState<Procedure[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState(asked?.status ?? 'all')
  const [departmentOptions, setDepartmentOptions] = useState([{ value: 'all', label: 'todos os departamentos' }])
  const [openProcedure, setOpenProcedure] = useState<Procedure | null>(null)
  const [formState, setFormState] = useState<FormState>(null)
  const [deleting, setDeleting] = useState<Procedure | null>(null)
  const [completing, setCompleting] = useState<Procedure | null>(null)

  useEffect(() => {
    listProcedures().then((data) => {
      setProcedures(data)
      setLoading(false)
      if (asked?.open) setOpenProcedure(data.find((p) => p.id === asked.open) ?? null)
    })
    listDepartments().then((data) => {
      setDepartmentOptions([{ value: 'all', label: 'todos os departamentos' }, ...data.map((d) => ({ value: d, label: d }))])
    })
  }, [asked?.open])

  useEffect(() => {
    if (!isSupabase) return
    const channel = supabase!
      .channel('procedures-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'procedures' }, (payload) => {
        rowToProcedure(payload.new as ProcedureRow).then((procedure) => {
          setProcedures((prev) => (prev.some((p) => p.id === procedure.id) ? prev : [procedure, ...prev]))
        })
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'procedures' }, (payload) => {
        rowToProcedure(payload.new as ProcedureRow).then((procedure) => {
          setProcedures((prev) =>
            prev.some((p) => p.id === procedure.id)
              ? prev.map((p) => (p.id === procedure.id ? procedure : p))
              : [procedure, ...prev],
          )
          setOpenProcedure((prev) => (prev && prev.id === procedure.id ? procedure : prev))
        })
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'procedures' }, (payload) => {
        const oldId = (payload.old as { id: string }).id
        setProcedures((prev) => prev.filter((p) => p.id !== oldId))
        setOpenProcedure((prev) => (prev && prev.id === oldId ? null : prev))
      })
      .subscribe()
    return () => {
      supabase!.removeChannel(channel)
    }
  }, [])

  const visibleProcedures = useMemo(() => {
    return procedures.filter((p) => {
      if (search.trim() && !p.title.toLowerCase().includes(search.toLowerCase())) return false
      if (departmentFilter !== 'all' && p.department !== departmentFilter) return false
      if (statusFilter !== 'all' && p.status !== statusFilter) return false
      return true
    })
  }, [procedures, search, departmentFilter, statusFilter])

  async function handleToggleStep(procedureId: string, stepId: string) {
    try {
      const updated = await toggleStep(procedureId, stepId)
      setProcedures((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      setOpenProcedure((prev) => (prev && prev.id === updated.id ? updated : prev))
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível atualizar a etapa.', 'error')
    }
  }

  async function handleToggleVideoWatched(procedureId: string) {
    try {
      const updated = await toggleVideoWatched(procedureId)
      setProcedures((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      setOpenProcedure((prev) => (prev && prev.id === updated.id ? updated : prev))
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível atualizar o vídeo.', 'error')
    }
  }

  async function handleFormSubmit(values: ProcedureFormValues) {
    try {
      if (formState?.mode === 'edit') {
        const updated = await updateProcedure(formState.procedure.id, values)
        setProcedures((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
        setOpenProcedure((prev) => (prev && prev.id === updated.id ? updated : prev))
        toast(`${updated.title} foi atualizado.`)
      } else {
        const newProcedure = await createProcedure({ ...values, author: user?.name ?? 'Você' })
        // dedupe against the realtime subscription below: creating with an attached file does an
        // INSERT then an UPDATE server-side, and the UPDATE's realtime event can arrive before this
        // optimistic add runs, already having inserted the row — without this check it doubles up.
        setProcedures((prev) =>
          prev.some((p) => p.id === newProcedure.id) ? prev.map((p) => (p.id === newProcedure.id ? newProcedure : p)) : [newProcedure, ...prev],
        )
        toast(`${newProcedure.title} foi criado.`)
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível salvar o procedimento.', 'error')
      throw err
    }
  }

  async function handleDelete() {
    if (!deleting) return
    try {
      await deleteProcedure(deleting.id)
      setProcedures((prev) => prev.filter((p) => p.id !== deleting.id))
      setOpenProcedure(null)
      toast(`${deleting.title} foi excluído.`, 'error')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível excluir o procedimento.', 'error')
    }
  }

  async function handleComplete() {
    if (!completing || !user) return
    try {
      const { procedure: updated } = await completeProcedure(completing.id, user.id, user.name)
      setProcedures((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      setOpenProcedure(null)
      toast(`${completing.title} foi concluído.`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível concluir o procedimento.', 'error')
    }
  }

  const editingInitialData: ProcedureFormValues | undefined =
    formState?.mode === 'edit'
      ? {
          title: formState.procedure.title,
          department: formState.procedure.department,
          responsible: formState.procedure.responsible,
          status: formState.procedure.status,
          estimatedMinutes: formState.procedure.estimatedMinutes,
          steps: formState.procedure.steps.map((s) => ({ id: s.id, text: s.text })),
          videoUrl: formState.procedure.videoUrl,
          videoName: formState.procedure.videoName,
          externalLinks: formState.procedure.externalLinks,
        }
      : undefined

  const filtered = !!search || departmentFilter !== 'all' || statusFilter !== 'all'

  return (
    <Page>
      <PageCall
        name="Procedimentos"
        arg={<SearchArg value={search} onChange={setSearch} label="Buscar procedimentos" />}
        actions={<Button onClick={() => setFormState({ mode: 'create' })}>Novo procedimento</Button>}
      >
        {loading ? <span>carregando</span> : <Counted value={visibleProcedures.length} one="procedimento," many="procedimentos," />}
        {user?.role === 'admin' && (
          <>
            <Select
              value={departmentFilter}
              onChange={setDepartmentFilter}
              options={departmentOptions}
              triggerClassName="pg-select"
              chosen={departmentFilter !== 'all'}
              aria-label="Filtrar por departamento"
            />
            <span className="-ml-[0.3em]">,</span>
          </>
        )}
        <Select value={statusFilter} onChange={setStatusFilter} options={statusOptions} triggerClassName="pg-select" chosen={statusFilter !== 'all'} aria-label="Filtrar por status" />
      </PageCall>

      {loading ? (
        <RowsWaiting rows={8} />
      ) : visibleProcedures.length === 0 ? (
        <p className="pg-none">
          {filtered ? (
            <>
              Nenhum procedimento assim.{' '}
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setDepartmentFilter('all')
                  setStatusFilter('all')
                }}
              >
                Mostrar todos
              </button>
            </>
          ) : (
            <>
              Nenhum procedimento ainda.{' '}
              <button type="button" onClick={() => setFormState({ mode: 'create' })}>
                Escrever o primeiro
              </button>
            </>
          )}
        </p>
      ) : (
        <Rows label="Procedimentos" cols="6rem 9rem 4rem 8.4rem">
          {visibleProcedures.map((p, i) => {
            const total = p.steps.length
            const done = p.completedStepIds.length
            return (
              <Row
                key={p.id}
                index={i}
                title={p.title}
                progress={total ? done / total : 0}
                onOpen={() => setOpenProcedure(p)}
                facts={
                  <>
                    <strong>{p.status === 'rascunho' && 'rascunho'}</strong>
                    <span>{p.department}</span>
                    <span>{p.estimatedMinutes} min</span>
                    {p.completed ? (
                      <b>concluído</b>
                    ) : (
                      <span>
                        {done} de {total} {total === 1 ? 'etapa' : 'etapas'}
                      </span>
                    )}
                  </>
                }
                actions={
                  canManageProcedure(p, user)
                    ? [
                        { label: 'Editar', about: `Editar ${p.title}`, onClick: () => setFormState({ mode: 'edit', procedure: p }) },
                        { label: 'Excluir', about: `Excluir ${p.title}`, onClick: () => setDeleting(p), danger: true },
                      ]
                    : undefined
                }
              />
            )
          })}
        </Rows>
      )}

      <ProcedureSheet
        procedure={openProcedure}
        onClose={() => setOpenProcedure(null)}
        onToggleStep={handleToggleStep}
        onToggleVideoWatched={handleToggleVideoWatched}
        onEdit={(procedure) => setFormState({ mode: 'edit', procedure })}
        onDelete={setDeleting}
        onComplete={setCompleting}
      />

      <ProcedureFormModal
        open={!!formState}
        onClose={() => setFormState(null)}
        onSubmit={handleFormSubmit}
        initialData={editingInitialData}
      />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Excluir procedimento"
        description={`Tem certeza que deseja excluir "${deleting?.title}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Excluir"
      />

      <ConfirmDialog
        open={!!completing}
        onClose={() => setCompleting(null)}
        onConfirm={handleComplete}
        title="Concluir procedimento"
        description={`Isso marca "${completing?.title}" como concluído e registra a conclusão na tela de início.`}
        confirmLabel="Concluir"
        variant="primary"
      />
    </Page>
  )
}
