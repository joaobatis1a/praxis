import { supabase } from '../../lib/supabaseClient'
import type { AuthUser } from '../auth/types'
import type { SupportMessage, SupportTicket, SupportTicketStatus } from './types'

export interface TicketRow {
  id: string
  user_id: string
  user_name: string
  user_email: string
  user_role: 'admin' | 'gestor' | 'colaborador'
  company_name: string
  company_number: number | null
  title: string
  status: SupportTicketStatus
  created_at: string
  hidden_by_user: boolean
  hidden_by_admin: boolean
}

export interface MessageRow {
  id: string
  ticket_id: string
  sender_id: string | null
  sender_name: string
  sender_avatar_url: string | null
  is_owner: boolean
  message: string
  created_at: string
  is_system: boolean
}

export function rowToMessage(row: MessageRow): SupportMessage {
  return {
    id: row.id,
    ticketId: row.ticket_id,
    senderId: row.sender_id,
    senderName: row.sender_name,
    senderAvatarUrl: row.sender_avatar_url,
    isOwner: row.is_owner,
    message: row.message,
    createdAt: row.created_at,
    isSystem: row.is_system,
  }
}

export function rowToTicket(row: TicketRow, messages: SupportMessage[]): SupportTicket {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    userEmail: row.user_email,
    userRole: row.user_role,
    companyName: row.company_name,
    companyNumber: row.company_number,
    title: row.title,
    status: row.status,
    createdAt: row.created_at,
    messages,
  }
}

async function attachMessages(rows: TicketRow[]): Promise<SupportTicket[]> {
  if (rows.length === 0) return []
  const { data, error } = await supabase
    .from('support_messages')
    .select('*')
    .in('ticket_id', rows.map((r) => r.id))
    .order('created_at', { ascending: true })
  const messages = error || !data ? [] : (data as MessageRow[]).map(rowToMessage)
  return rows.map((row) => rowToTicket(row, messages.filter((m) => m.ticketId === row.id)))
}

export async function createTicket(user: AuthUser, title: string, message: string): Promise<SupportTicket> {
  const { data, error } = await supabase
    .from('support_tickets')
    .insert({ user_name: user.name, user_email: user.email, title })
    .select()
    .single()
  if (error || !data) throw new Error('Não foi possível enviar sua mensagem.')
  const ticketRow = data as TicketRow

  const { data: msgData, error: msgError } = await supabase
    .from('support_messages')
    .insert({ ticket_id: ticketRow.id, sender_id: user.id, sender_name: user.name, sender_avatar_url: user.avatarUrl ?? null, is_owner: false, message })
    .select()
    .single()
  if (msgError || !msgData) throw new Error('Não foi possível enviar sua mensagem.')
  return rowToTicket(ticketRow, [rowToMessage(msgData as MessageRow)])
}

export async function listMyTickets(userId: string): Promise<SupportTicket[]> {
  const { data, error } = await supabase
    .from('support_tickets')
    .select('*')
    .eq('user_id', userId)
    .eq('hidden_by_user', false)
    .order('created_at', { ascending: false })
  if (error || !data) return []
  return attachMessages(data as TicketRow[])
}

/** Refetches a single ticket with its messages — used to bring a ticket back into the admin
 * inbox's local state after it reappears live (e.g. hidden, then reopened by the other side
 * replying), since the realtime UPDATE payload alone carries no message history. */
export async function fetchTicket(ticketId: string): Promise<SupportTicket | null> {
  const { data, error } = await supabase.from('support_tickets').select('*').eq('id', ticketId).single()
  if (error || !data) return null
  const [ticket] = await attachMessages([data as TicketRow])
  return ticket ?? null
}

export async function listAllTickets(): Promise<SupportTicket[]> {
  const { data, error } = await supabase
    .from('support_tickets')
    .select('*')
    .eq('hidden_by_admin', false)
    .order('created_at', { ascending: false })
  if (error || !data) return []
  return attachMessages(data as TicketRow[])
}

export async function sendMessage(ticketId: string, sender: { id: string; name: string; avatarUrl?: string | null }, message: string, isOwner: boolean): Promise<SupportMessage> {
  const { data, error } = await supabase
    .from('support_messages')
    .insert({ ticket_id: ticketId, sender_id: sender.id, sender_name: sender.name, sender_avatar_url: sender.avatarUrl ?? null, is_owner: isOwner, message })
    .select()
    .single()
  if (error || !data) throw new Error('Não foi possível enviar a mensagem.')
  return rowToMessage(data as MessageRow)
}

/** Either the ticket's own user or any maintenance account can close/reopen it (see
 * 052_support_ticket_simplified_status.sql) — replying to a closed ticket also reopens it
 * automatically server-side, so there's no separate manual "reopen" path needed in practice. */
export async function setTicketStatus(ticketId: string, status: SupportTicketStatus): Promise<void> {
  const { error } = await supabase.rpc('set_support_ticket_status', { p_ticket_id: ticketId, p_status: status })
  if (error) throw new Error('Não foi possível atualizar o status.')
  return
}

/** Hides the ticket from the caller's own side only (see 049_support_ticket_per_side_delete.sql) —
 * the row is only actually deleted once both the sender and a maintenance account have hidden it.
 * Only allowed once the ticket is closed (encerrado) — enforced again server-side in 051, since the
 * UI hiding the button isn't enough to stop a direct RPC call. */
export async function deleteTicket(ticketId: string, asAdmin: boolean): Promise<void> {
  const { error } = await supabase.rpc('hide_support_ticket', { p_ticket_id: ticketId, p_as_admin: asAdmin })
  if (error) throw new Error(error.message.includes('encerrado') ? error.message : 'Não foi possível excluir o chamado.')
  return
}
