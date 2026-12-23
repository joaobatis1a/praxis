import { isSupabase } from '../../lib/dataSource'
import { supabase } from '../../lib/supabaseClient'
import { monthlyCompletions, recentActivity, recentProcedures } from '../../mocks/dashboard'
import { notices as mockNotices } from '../../mocks/notices'
import { procedures as mockProcedures } from '../../mocks/procedures'
import { teamMembers as mockTeamMembers } from '../../mocks/teamMembers'
import type { Role } from '../auth/types'
import { listDocuments } from '../library/api'
import { listNotices } from '../notices/api'
import { listCompletions } from '../procedures/api'

function delay<T>(value: T, ms = 300): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

export function formatRelativeTime(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime()
  const minutes = Math.round(diffMs / 60000)
  if (minutes < 60) return minutes <= 1 ? 'agora mesmo' : `há ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `há ${hours} hora${hours > 1 ? 's' : ''}`
  const days = Math.round(hours / 24)
  return `há ${days} dia${days > 1 ? 's' : ''}`
}

type ActivityType = 'document' | 'user' | 'procedure'

interface ActivityItem {
  id: string
  type: ActivityType
  description: string
  time: string
}

interface RawActivityItem extends ActivityItem {
  at: string
}

interface StatValue {
  value: number
}

interface DashboardStats {
  colaboradores: StatValue
  procedimentosConcluidos: StatValue
  documentosPublicados: StatValue
  progressoMedio: StatValue
}

interface RecentNotice {
  id: string
  description: string
  authorName: string
  recipientLabel: string
  time: string
}

function emptyRoleBreakdown(): Record<Role, number> {
  return { admin: 0, gestor: 0, colaborador: 0 }
}

function lastNMonths(n: number): { start: Date; end: Date; label: string; name: string }[] {
  const now = new Date()
  const months = []
  for (let i = n - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)
    const label = start.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
    months.push({ start, end, label: label.charAt(0).toUpperCase() + label.slice(1), name: start.toLocaleDateString('pt-BR', { month: 'long' }) })
  }
  return months
}

/** sample data only: how far along the published procedures are, on average */
function averageProgress(): number {
  const published = mockProcedures.filter((p) => p.status === 'publicado')
  const sum = published.reduce((total, p) => total + (p.steps.length ? p.completedStepIds.length / p.steps.length : 0), 0)
  return Math.round((sum / (published.length || 1)) * 100)
}

export async function getAdminDashboard() {
  if (isSupabase) {
    const [
      { count: colaboradoresCount },
      { count: documentosCount },
      completions,
      { data: procRows },
      { data: profileRows },
      { data: docRows },
      { data: roleRows },
      notices,
    ] = await Promise.all([
      supabase!.from('profiles').select('*', { count: 'exact', head: true }),
      supabase!.from('library_documents').select('*', { count: 'exact', head: true }),
      listCompletions(),
      supabase!.from('procedures').select('id, title, status, completed, created_at').order('created_at', { ascending: false }),
      supabase!.from('profiles').select('id, name, department, created_at').order('created_at', { ascending: false }).limit(30),
      supabase!.from('library_documents').select('id, title, author, created_at').order('created_at', { ascending: false }).limit(30),
      supabase!.from('profiles').select('role'),
      listNotices(),
    ])

    const procedures = procRows ?? []
    const published = procedures.filter((p) => p.status === 'publicado')
    const progressoMedio = published.length ? Math.round((published.filter((p) => p.completed).length / published.length) * 100) : 0
    const draftProcedures = procedures.filter((p) => p.status === 'rascunho').length

    const roleBreakdown = emptyRoleBreakdown()
    for (const row of (roleRows as { role: Role }[] | null) ?? []) {
      roleBreakdown[row.role] = (roleBreakdown[row.role] ?? 0) + 1
    }

    const recentNotices: RecentNotice[] = notices.slice(0, 5).map((n) => ({
      id: n.id,
      description: n.description,
      authorName: n.authorName,
      recipientLabel: n.recipientLabel,
      time: formatRelativeTime(n.createdAt),
    }))

    const months = lastNMonths(6)
    const progressHistoryReal = months.map(({ start, end, label, name }) => ({
      month: label,
      name,
      progresso: completions.filter((c) => {
        const t = new Date(c.completedAt).getTime()
        return t >= start.getTime() && t < end.getTime()
      }).length,
    }))

    const documentActivity: RawActivityItem[] = (docRows ?? []).map((d) => ({
      id: `doc-${d.id}`,
      type: 'document',
      description: `${d.author} publicou "${d.title}"`,
      at: d.created_at,
      time: formatRelativeTime(d.created_at),
    }))
    const userActivity: RawActivityItem[] = (profileRows ?? []).map((p) => ({
      id: `user-${p.id}`,
      type: 'user',
      description: `${p.name} foi adicionado à equipe${p.department ? ` de ${p.department}` : ''}`,
      at: p.created_at,
      time: formatRelativeTime(p.created_at),
    }))
    const procedureActivity: RawActivityItem[] = procedures.slice(0, 30).map((p) => ({
      id: `proc-${p.id}`,
      type: 'procedure',
      description: `Procedimento "${p.title}" foi atualizado`,
      at: p.created_at,
      time: formatRelativeTime(p.created_at),
    }))
    const completionActivity: RawActivityItem[] = completions.slice(0, 30).map((c) => ({
      id: c.id,
      type: 'procedure',
      description: `${c.userName} concluiu o procedimento "${c.procedureTitle}"`,
      at: c.completedAt,
      time: formatRelativeTime(c.completedAt),
    }))

    const activity: ActivityItem[] = [...documentActivity, ...userActivity, ...procedureActivity, ...completionActivity]
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 60)
      .map(({ id, type, description, time }) => ({ id, type, description, time }))

    const stats: DashboardStats = {
      colaboradores: { value: colaboradoresCount ?? 0 },
      procedimentosConcluidos: { value: completions.length },
      documentosPublicados: { value: documentosCount ?? 0 },
      progressoMedio: { value: progressoMedio },
    }

    return { stats, progressHistory: progressHistoryReal, activity, draftProcedures, roleBreakdown, recentNotices }
  }

  const completions = await listCompletions()
  const sampleActivity = recentActivity.map(({ hoursAgo, ...a }) => ({ ...a, at: new Date(Date.now() - hoursAgo * 3600000).toISOString() }))
  const completionActivity = completions.map((c) => ({
    id: c.id,
    type: 'procedure' as const,
    description: `${c.userName} concluiu o procedimento "${c.procedureTitle}"`,
    at: c.completedAt,
  }))
  const progressHistory = lastNMonths(monthlyCompletions.length).map(({ label, name }, i) => ({ month: label, name, progresso: monthlyCompletions[i] }))
  const stats: DashboardStats = {
    colaboradores: { value: mockTeamMembers.length },
    procedimentosConcluidos: { value: monthlyCompletions.reduce((sum, n) => sum + n, 0) },
    documentosPublicados: { value: (await listDocuments()).length },
    progressoMedio: { value: averageProgress() },
  }
  const draftProcedures = mockProcedures.filter((p) => p.status === 'rascunho').length
  const roleBreakdown = emptyRoleBreakdown()
  for (const member of mockTeamMembers) {
    roleBreakdown[member.role] = (roleBreakdown[member.role] ?? 0) + 1
  }
  const recentNotices: RecentNotice[] = [...mockNotices]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)
    .map((n) => ({
      id: n.id,
      description: n.description,
      authorName: n.authorName,
      recipientLabel: n.recipientLabel,
      time: formatRelativeTime(n.createdAt),
    }))

  return delay({
    stats,
    progressHistory,
    activity: [...completionActivity, ...sampleActivity]
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .map(({ at, ...a }) => ({ ...a, time: formatRelativeTime(at) })),
    draftProcedures,
    roleBreakdown,
    recentNotices,
  })
}

export async function getColaboradorDashboard(userId: string) {
  if (isSupabase) {
    const [completions, { count: publishedCount }, { data: procRows }, docs] = await Promise.all([
      listCompletions(),
      supabase!.from('procedures').select('*', { count: 'exact', head: true }).eq('status', 'publicado'),
      supabase!
        .from('procedures')
        .select('id, title, status, created_at')
        .eq('status', 'publicado')
        .order('created_at', { ascending: false })
        .limit(5),
      listDocuments(),
    ])

    const myCompletions = completions.filter((c) => c.userId === userId)
    const myCompletedProcedureIds = new Set(myCompletions.map((c) => c.procedureId))
    const overallProgress = publishedCount
      ? Math.round((myCompletedProcedureIds.size / publishedCount) * 100)
      : 0

    return {
      overallProgress,
      procedures: (procRows ?? []).map((p) => ({ id: p.id, title: p.title, updated: formatRelativeTime(p.created_at) })),
      completions: myCompletions,
      favorites: docs.filter((d) => d.favorite).map((d) => ({ id: d.id, title: d.title })),
    }
  }

  const [completions, docs] = await Promise.all([listCompletions(), listDocuments()])
  const myCompletions = completions.filter((c) => c.userId === userId)
  return delay({
    overallProgress: averageProgress(),
    procedures: recentProcedures,
    completions: myCompletions,
    favorites: docs.filter((d) => d.favorite).map((d) => ({ id: d.id, title: d.title })),
  })
}
