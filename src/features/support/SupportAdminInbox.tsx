import { useEffect, useState } from 'react'
import { Counted, Page, PageCall, RowsWaiting } from '../../components/page'
import { ConfirmDialog, useToast } from '../../components/ui'
import { isSupabase } from '../../lib/dataSource'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../auth/AuthContext'
import { deleteTicket, fetchTicket, listAllTickets, rowToMessage, rowToTicket, sendMessage, setTicketStatus, type MessageRow, type TicketRow } from './api'
import { TicketLine } from './components/TicketLine'
import type { SupportTicket, SupportTicketStatus } from './types'

const statusOrder: SupportTicketStatus[] = ['aberto', 'encerrado']

export function SupportAdminInbox() {
  const { user, noCompanySession } = useAuth()
  // A bare maintenance account (redeemed via a maintenance code, no company) has no `user` —
  // only `noCompanySession` — but can still reply here, so it needs its own identity fallback.
  const sender = user ?? noCompanySession
  const { toast } = useToast()
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<SupportTicket | null>(null)

  useEffect(() => {
    listAllTickets().then((data) => {
      setTickets(data)
      setLoading(false)
    })
  }, [])

  function addMessage(ticketId: string, msg: SupportTicket['messages'][number]) {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId && !t.messages.some((m) => m.id === msg.id) ? { ...t, messages: [...t.messages, msg] } : t)),
    )
  }

  useEffect(() => {
    if (!isSupabase) return
    const channel = supabase!
      .channel('support-admin-inbox')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'support_tickets' }, (payload) => {
        const row = payload.new as TicketRow
        setTickets((prev) => (prev.some((t) => t.id === row.id) ? prev : [rowToTicket(row, []), ...prev]))
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'support_messages' }, (payload) => {
        const msg = rowToMessage(payload.new as MessageRow)
        addMessage(msg.ticketId, msg)
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'support_tickets' }, (payload) => {
        const row = payload.new as TicketRow
        if (row.hidden_by_admin) {
          setTickets((prev) => prev.filter((t) => t.id !== row.id))
          return
        }
        setTickets((prev) => {
          if (!prev.some((t) => t.id === row.id)) {
            // was previously removed from this list (e.g. hidden, then reopened by a reply) —
            // fetch it back with its full message history instead of trying to patch a row we don't have
            fetchTicket(row.id).then((t) => {
              if (t) setTickets((cur) => (cur.some((x) => x.id === t.id) ? cur : [t, ...cur]))
            })
            return prev
          }
          return prev.map((t) => (t.id === row.id ? { ...t, status: row.status, title: row.title } : t))
        })
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'support_tickets' }, (payload) => {
        const oldId = (payload.old as { id: string }).id
        setTickets((prev) => prev.filter((t) => t.id !== oldId))
      })
      .subscribe()
    return () => {
      supabase!.removeChannel(channel)
    }
  }, [])

  async function handleSendMessage(ticketId: string, text: string) {
    if (!sender) return
    try {
      const msg = await sendMessage(ticketId, { id: sender.id, name: sender.name, avatarUrl: sender.avatarUrl }, text, true)
      addMessage(ticketId, msg)
      // replying to a closed ticket reopens it server-side (trigger) — reflect that immediately
      // instead of waiting for the realtime UPDATE event to arrive
      setTickets((prev) => prev.map((t) => (t.id === ticketId && t.status === 'encerrado' ? { ...t, status: 'aberto' } : t)))
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível enviar a mensagem.', 'error')
    }
  }

  async function handleCloseTicket(ticketId: string) {
    try {
      await setTicketStatus(ticketId, 'encerrado')
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status: 'encerrado' } : t)))
      toast('Chamado encerrado.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível encerrar o chamado.', 'error')
    }
  }

  async function handleDelete() {
    if (!deleting) return
    try {
      await deleteTicket(deleting.id, true)
      setTickets((prev) => prev.filter((t) => t.id !== deleting.id))
      setDeleting(null)
      toast('Chamado excluído.', 'error')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível excluir o chamado.', 'error')
    }
  }

  const sorted = [...tickets].sort((a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status))

  return (
    <Page>
      <PageCall name="Suporte" arg="empresas">
        {loading ? <span>carregando</span> : <Counted value={tickets.filter((t) => t.status === 'aberto').length} one="chamado aberto" many="chamados abertos" />}
      </PageCall>

      {loading ? (
        <RowsWaiting rows={3} />
      ) : tickets.length === 0 ? (
        <p className="pg-none">Nenhuma mensagem por enquanto.</p>
      ) : (
        <ul className="pg-rows">
          {sorted.map((ticket) => (
            <TicketLine
              key={ticket.id}
              ticket={ticket}
              asOwner
              onSend={(text) => handleSendMessage(ticket.id, text)}
              onCloseTicket={() => handleCloseTicket(ticket.id)}
              onDelete={() => setDeleting(ticket)}
            />
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Excluir chamado"
        description="Tem certeza que deseja excluir este chamado? Essa ação não pode ser desfeita."
        confirmLabel="Excluir"
      />
    </Page>
  )
}
