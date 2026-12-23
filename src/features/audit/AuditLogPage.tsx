import { useEffect, useMemo, useState } from 'react'
import { Counted, Page, PageCall, Row, Rows, RowsWaiting, SearchArg } from '../../components/page'
import { Button, Select } from '../../components/ui'
import type { AuditEntityType, AuditLogEntry } from './api'
import { listAuditLog } from './api'

const entityNoun: Record<AuditEntityType, string> = {
  procedure: 'o procedimento',
  document: 'o documento',
  notice: 'o aviso',
  user: '',
}

const actionVerb: Record<AuditLogEntry['action'], string> = {
  created: 'criou',
  updated: 'atualizou',
  published: 'publicou',
  deleted: 'excluiu',
  role_changed: 'mudou o cargo de',
  department_changed: 'mudou o departamento de',
  deactivated: 'desativou',
  reactivated: 'reativou',
}

const roleLabel: Record<string, string> = {
  admin: 'Proprietário',
  gestor: 'Gestor',
  colaborador: 'Colaborador',
}

/** the sentence in pieces: what was done, to what, and from what to what */
function describe(entry: AuditLogEntry): { action: string; target: string; detail?: string } {
  const verb = actionVerb[entry.action]
  if (entry.entityType !== 'user') return { action: `${verb} ${entityNoun[entry.entityType]}`, target: entry.entityLabel }
  const { from, to } = entry.metadata ?? {}
  if (!from || !to) return { action: verb, target: entry.entityLabel }
  const name = (v: string) => (entry.action === 'role_changed' ? (roleLabel[v] ?? v) : v)
  return { action: verb, target: entry.entityLabel, detail: `de ${name(from)} para ${name(to)}` }
}

const filterOptions = [
  { value: 'todos', label: 'todos os tipos' },
  { value: 'procedure', label: 'em procedimentos' },
  { value: 'document', label: 'em documentos' },
  { value: 'notice', label: 'em avisos' },
  { value: 'user', label: 'em usuários' },
]

export function AuditLogPage() {
  const [entries, setEntries] = useState<AuditLogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [entityFilter, setEntityFilter] = useState('todos')
  const [search, setSearch] = useState('')

  useEffect(() => {
    listAuditLog(0).then(({ entries: page, hasMore: more }) => {
      setEntries(page)
      setHasMore(more)
      setLoading(false)
    })
  }, [])

  async function handleLoadMore() {
    setLoadingMore(true)
    const { entries: page, hasMore: more } = await listAuditLog(entries.length)
    setEntries((prev) => [...prev, ...page])
    setHasMore(more)
    setLoadingMore(false)
  }

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (entityFilter !== 'todos' && e.entityType !== entityFilter) return false
      if (search.trim()) {
        const q = search.trim().toLowerCase()
        if (!e.actorName.toLowerCase().includes(q) && !e.entityLabel.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [entries, entityFilter, search])

  return (
    <Page>
      <PageCall name="Atividade" arg={<SearchArg value={search} onChange={setSearch} label="Buscar por pessoa ou item" />}>
        {loading ? <span>carregando</span> : <Counted value={filtered.length} one="mudança," many="mudanças," />}
        <Select value={entityFilter} onChange={setEntityFilter} options={filterOptions} triggerClassName="pg-select" chosen={entityFilter !== 'todos'} aria-label="Filtrar por tipo" />
      </PageCall>

      {loading ? (
        <RowsWaiting rows={6} />
      ) : filtered.length === 0 ? (
        <p className="pg-none">
          Nenhuma mudança assim.{' '}
          {(search || entityFilter !== 'todos') && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setEntityFilter('todos')
              }}
            >
              Mostrar todas
            </button>
          )}
        </p>
      ) : (
        <Rows label="Mudanças, da mais nova para a mais antiga">
          {filtered.map((entry, i) => {
            const { action, target, detail } = describe(entry)
            return (
              <Row
                key={entry.id}
                index={i}
                title={
                  <>
                    {entry.actorName} <span className="font-normal text-text-muted">{action}</span> {target}
                    {detail && <span className="font-normal text-text-muted"> {detail}</span>}
                  </>
                }
                facts={<span className="whitespace-nowrap">{entry.time}</span>}
              />
            )
          })}
        </Rows>
      )}

      {!loading && hasMore && (
        <div className="mt-8">
          <Button variant="secondary" onClick={handleLoadMore} disabled={loadingMore}>
            {loadingMore ? 'Carregando...' : 'Carregar mais'}
          </Button>
        </div>
      )}
    </Page>
  )
}
