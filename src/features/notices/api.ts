import { supabase } from '../../lib/supabaseClient'
import type { Notice, NoticeRecipientType } from './types'
import { notify } from '../notifications/api'

interface NoticeRow {
  id: string
  procedure_id: string
  procedure_title: string
  description: string
  author_id: string | null
  author_name: string
  recipient_type: NoticeRecipientType
  recipient_id: string
  recipient_label: string
  read: boolean
  created_at: string
  reply: string | null
  replied_at: string | null
}

function rowToNotice(row: NoticeRow): Notice {
  return {
    id: row.id,
    procedureId: row.procedure_id,
    procedureTitle: row.procedure_title,
    description: row.description,
    authorId: row.author_id,
    authorName: row.author_name,
    recipientType: row.recipient_type,
    recipientId: row.recipient_id,
    recipientLabel: row.recipient_label,
    createdAt: row.created_at,
    read: row.read,
    reply: row.reply,
    repliedAt: row.replied_at,
  }
}

export interface CreateNoticeInput {
  procedureId: string
  procedureTitle: string
  description: string
  authorId: string
  authorName: string
  recipientType: NoticeRecipientType
  recipientId: string
  recipientLabel: string
}

export async function listNotices(): Promise<Notice[]> {
  const { data, error } = await supabase.from('notices').select('*').order('created_at', { ascending: false })
  if (error || !data) throw new Error('Não foi possível carregar os avisos.')
  return (data as NoticeRow[]).map(rowToNotice)
}

export async function createNotice(input: CreateNoticeInput): Promise<Notice> {
  const { data, error } = await supabase
    .from('notices')
    .insert({
      procedure_id: input.procedureId,
      procedure_title: input.procedureTitle,
      description: input.description,
      author_name: input.authorName,
      recipient_type: input.recipientType,
      recipient_id: input.recipientId,
      recipient_label: input.recipientLabel,
    })
    .select()
    .single()
  if (error || !data) throw new Error('Não foi possível criar o aviso.')
  const newNotice = rowToNotice(data as NoticeRow)
  notify({
    type: 'aviso',
    title: 'Novo aviso',
    description: `${input.authorName} enviou um aviso sobre "${input.procedureTitle}"`,
    ...(input.recipientType === 'user' ? { targetUserId: input.recipientId } : { targetDepartment: input.recipientId }),
    linkTo: '/avisos',
  })
  return newNotice
}

export async function markAsRead(id: string): Promise<Notice> {
  const { data, error } = await supabase.from('notices').update({ read: true }).eq('id', id).select().single()
  if (error || !data) throw new Error('Não foi possível atualizar o aviso.')
  return rowToNotice(data as NoticeRow)
}

export async function replyToNotice(id: string, reply: string, replierName: string): Promise<Notice> {
  const { data, error } = await supabase
    .from('notices')
    .update({ reply, replied_at: new Date().toISOString(), read: true })
    .eq('id', id)
    .select()
    .single()
  if (error || !data) throw new Error('Não foi possível enviar a resposta.')
  const updated = rowToNotice(data as NoticeRow)
  if (updated.authorId) {
    notify({
      type: 'aviso-respondido',
      title: 'Resposta ao seu aviso',
      description: `${replierName} respondeu ao seu aviso sobre "${updated.procedureTitle}"`,
      targetUserId: updated.authorId,
      linkTo: '/avisos',
    })
  }
  return updated
}

export async function deleteNotice(id: string): Promise<void> {
  const { error } = await supabase.from('notices').delete().eq('id', id)
  if (error) throw new Error('Não foi possível remover o aviso.')
}
