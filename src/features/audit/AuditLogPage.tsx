import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, ClipboardList, History, Megaphone, Users, type LucideIcon } from 'lucide-react'
import { Avatar, Button, Select, Skeleton } from '../../components/ui'
import { staggerContainer, staggerItem } from '../../lib/motionVariants'
import type { AuditEntityType, AuditLogEntry } from './api'
import { listAuditLog } from './api'

const iconByEntity: Record<AuditEntityType, LucideIcon> = {
  procedure: ClipboardList,
  document: BookOpen,
  notice: Megaphone,
  user: Users,
}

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

function describeEntry(entry: AuditLogEntry): string {
  const { action, target, detail } = describeParts(entry)
  return `${action} ${target}${detail ? ` ${detail}` : ''}`
}

// the same sentence cut into the table's columns: what was done, to what, and any from → to detail
function describeParts(entry: AuditLogEntry): { action: string; target: string; detail?: string } {
  const verb = actionVerb[entry.action]
  if (entry.entityType === 'user') {
    if (entry.metadata?.from && entry.metadata?.to) {
      const isRole = entry.action === 'role_changed'
      const from = isRole ? roleLabel[entry.metadata.from] ?? entry.metadata.from : entry.metadata.from
      const to = isRole ? roleLabel[entry.metadata.to] ?? entry.metadata.to : entry.metadata.to
      return { action: verb, target: entry.entityLabel, detail: `(${from} → ${to})` }
    }
    return { action: verb, target: entry.entityLabel }
  }
  return { action: `${verb} ${entityNoun[entry.entityType]}`, target: `"${entry.entityLabel}"` }
}

const filterOptions = [
  { value: 'todos', label: 'Todos os tipos' },
  { value: 'procedure', label: 'Procedimentos' },
  { value: 'document', label: 'Documentos' },
  { value: 'notice', label: 'Avisos' },
  { value: 'user', label: 'Usuários' },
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
    <div className="mx-auto max-w-[1400px] p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Atividade</h1>
          <p className="mt-1 text-sm text-text-muted">Quem mudou o quê e quando, na sua empresa.</p>
        </div>
        <div className="flex w-full flex-wrap gap-3 lg:w-auto">
          <Select value={entityFilter} onChange={setEntityFilter} options={filterOptions} triggerClassName="w-48" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por pessoa ou item..."
            className="h-10 min-w-[200px] flex-1 rounded-md border border-border bg-surface-card px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none lg:w-80 lg:flex-none"
          />
        </div>
      </motion.div>

      <div className="mt-6 overflow-hidden rounded-lg bg-surface-card shadow-[var(--shadow-level-1)]">
        {/* column titles, wide screens only */}
        <div className="hidden grid-cols-[minmax(0,240px)_minmax(0,220px)_minmax(0,1fr)_120px] gap-x-6 border-b border-border px-5 py-3 text-xs font-semibold uppercase tracking-wider text-text-muted lg:grid">
          <span>Pessoa</span>
          <span>Ação</span>
          <span>Item</span>
          <span className="text-right">Quando</span>
        </div>

        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-3 py-16 text-center">
            <History size={28} className="text-text-muted" />
            <p className="text-sm text-text-muted">Nenhuma atividade encontrada.</p>
          </motion.div>
        ) : (
          <motion.ul variants={staggerContainer} initial="hidden" animate="show" className="divide-y divide-border">
            {filtered.map((entry) => {
              const Icon = iconByEntity[entry.entityType]
              const { action, target, detail } = describeParts(entry)
              return (
                <motion.li key={entry.id} variants={staggerItem} className="group transition-colors hover:bg-surface-hover">
                  {/* phones: one sentence per row */}
                  <div className="flex items-start gap-3 px-4 py-3 lg:hidden">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-text-secondary">
                      <Icon size={15} />
                    </div>
                    <p className="min-w-0 flex-1 text-sm text-text-secondary">
                      <span className="font-medium text-text-primary">{entry.actorName}</span> {describeEntry(entry)}
                    </p>
                    <span className="shrink-0 text-xs text-text-muted">{entry.time}</span>
                  </div>

                  {/* wide screens: one column per idea, so nothing floats in empty space */}
                  <div className="hidden grid-cols-[minmax(0,240px)_minmax(0,220px)_minmax(0,1fr)_120px] items-center gap-x-6 px-5 py-3 lg:grid">
                    <div className="group/person flex min-w-0 items-center gap-2.5 transition-transform duration-300 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-1">
                      <span className="rounded-full transition-shadow duration-300 group-hover/person:shadow-[0_8px_16px_-6px_rgba(0,0,0,0.45)]">
                        <Avatar name={entry.actorName} size={28} />
                      </span>
                      <span className="text-sm font-medium text-text-primary">{entry.actorName}</span>
                    </div>
                    <span className="text-sm text-text-secondary">{action}</span>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-surface text-text-secondary transition-colors group-hover:bg-primary/15 group-hover:text-primary">
                        <Icon size={14} />
                      </span>
                      <span className="text-sm text-text-primary">
                        {target}
                        {detail && <span className="ml-2 text-text-muted">{detail}</span>}
                      </span>
                    </div>
                    <span className="text-right text-xs text-text-muted">{entry.time}</span>
                  </div>
                </motion.li>
              )
            })}
          </motion.ul>
        )}
      </div>

      {!loading && hasMore && (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={handleLoadMore} disabled={loadingMore}>
            {loadingMore ? 'Carregando...' : 'Carregar mais'}
          </Button>
        </div>
      )}
    </div>
  )
}
