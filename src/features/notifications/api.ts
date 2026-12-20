import { supabase } from '../../lib/supabaseClient'
import type { AppNotification, NotificationType } from './types'
import type { Role } from '../auth/types'

export interface NotifyInput {
  type: NotificationType
  title: string
  description: string
  targetUserId?: string
  targetDepartment?: string
  targetRoles?: Role[]
  linkTo?: string
}

export interface NotificationRecipient {
  id: string
  role: Role
  department?: string
}

interface NotificationRow {
  id: string
  type: NotificationType
  title: string
  description: string
  created_at: string
  target_user_id: string | null
  target_department: string | null
  target_roles: Role[] | null
  link_to: string | null
}

function rowToNotification(row: NotificationRow, readBy: string[]): AppNotification {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    description: row.description,
    createdAt: row.created_at,
    readBy,
    targetUserId: row.target_user_id ?? undefined,
    targetDepartment: row.target_department ?? undefined,
    targetRoles: row.target_roles ?? undefined,
    linkTo: row.link_to ?? undefined,
  }
}

/** Fire-and-forget: called by other feature api.ts modules when a notify-worthy event happens. */
export async function notify(input: NotifyInput): Promise<void> {
  await supabase.from('notifications').insert({
    type: input.type,
    title: input.title,
    description: input.description,
    target_user_id: input.targetUserId ?? null,
    target_department: input.targetDepartment ?? null,
    target_roles: input.targetRoles ?? null,
    link_to: input.linkTo ?? null,
  })
}

export async function listNotifications(user: NotificationRecipient): Promise<(AppNotification & { read: boolean })[]> {
  const disabled = await getDisabledTypes()
  const { data, error } = await supabase
    .from('notifications')
    .select('*, notification_reads(user_id), notification_dismissals(user_id)')
    .order('created_at', { ascending: false })
  if (error || !data) return []
  return (data as (NotificationRow & { notification_reads: { user_id: string }[]; notification_dismissals: { user_id: string }[] })[])
    .filter((row) => !disabled.includes(row.type) && row.notification_dismissals.length === 0)
    .map((row) => {
      const read = row.notification_reads.length > 0
      return { ...rowToNotification(row, read ? [user.id] : []), read }
    })
}

export async function getDisabledTypes(): Promise<NotificationType[]> {
  const { data, error } = await supabase.from('notification_preferences').select('type')
  if (error || !data) return []
  return (data as { type: NotificationType }[]).map((r) => r.type)
}

export async function setTypeEnabled(type: NotificationType, enabled: boolean): Promise<NotificationType[]> {
  if (enabled) {
    const { error } = await supabase.from('notification_preferences').delete().eq('type', type)
    if (error) throw new Error('Não foi possível atualizar a preferência.')
  } else {
    const { error } = await supabase
      .from('notification_preferences')
      .upsert({ type }, { onConflict: 'user_id,type', ignoreDuplicates: true })
    if (error) throw new Error('Não foi possível atualizar a preferência.')
  }
  return getDisabledTypes()
}

export async function markAsRead(id: string): Promise<void> {
  const { error } = await supabase
    .from('notification_reads')
    .upsert({ notification_id: id }, { onConflict: 'notification_id,user_id', ignoreDuplicates: true })
  if (error) throw new Error('Não foi possível marcar como lida.')
}

export async function markAllAsRead(ids: string[]): Promise<void> {
  if (ids.length === 0) return

  const { error } = await supabase
    .from('notification_reads')
    .upsert(
      ids.map((id) => ({ notification_id: id })),
      { onConflict: 'notification_id,user_id', ignoreDuplicates: true },
    )
  if (error) throw new Error('Não foi possível marcar como lidas.')
}

/** Per-user dismiss — hides the notification from this user's list only. A notification targeted
 * at a whole department/role is one shared row read by many people, so this can't be a real
 * delete of the `notifications` row itself without removing it for everyone else too. */
export async function dismissNotification(id: string): Promise<void> {
  const { error } = await supabase
    .from('notification_dismissals')
    .upsert({ notification_id: id }, { onConflict: 'notification_id,user_id', ignoreDuplicates: true })
  if (error) throw new Error('Não foi possível apagar a notificação.')
}

export async function dismissAllNotifications(ids: string[]): Promise<void> {
  if (ids.length === 0) return

  const { error } = await supabase
    .from('notification_dismissals')
    .upsert(
      ids.map((id) => ({ notification_id: id })),
      { onConflict: 'notification_id,user_id', ignoreDuplicates: true },
    )
  if (error) throw new Error('Não foi possível limpar as notificações.')
}
