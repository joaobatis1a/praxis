import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { Page, PageCall, Part, RowsWaiting } from '../../components/page'
import { Button, ConfirmDialog, Input, Modal, Textarea, useToast } from '../../components/ui'
import { isSupabase } from '../../lib/dataSource'
import { supabase } from '../../lib/supabaseClient'
import { SALES_WHATSAPP_URL } from '../../lib/salesContact'
import { useAuth } from '../auth/AuthContext'
import { createTicket, deleteTicket, listMyTickets, rowToMessage, sendMessage, setTicketStatus, type MessageRow, type TicketRow } from './api'
import { SupportAdminInbox } from './SupportAdminInbox'
import { TicketLine } from './components/TicketLine'
import type { SupportTicket } from './types'

export function SupportPage() {
  const { isMaintenanceAccount } = useAuth()
  if (isMaintenanceAccount) return <SupportAdminInbox />
  return <SupportContact />
}

function SupportContact() {
  const { user } = useAuth()
  const { toast } = useToast()

  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [loadingTickets, setLoadingTickets] = useState(true)
  const [deleting, setDeleting] = useState<SupportTicket | null>(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const submitBtnRef = useRef<HTMLButtonElement>(null)

  // iOS Safari overlays the on-screen keyboard on top of this fixed-position modal instead of
  // shrinking the viewport for it, so the submit button can end up hidden behind the keyboard
  // with no visible cue to scroll — force it into view shortly after the keyboard finishes animating in.
  function scrollSubmitIntoView() {
    setTimeout(() => submitBtnRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)
  }

  useEffect(() => {
    if (!user) return
    listMyTickets(user.id).then((data) => {
      setTickets(data)
      setLoadingTickets(false)
    })
  }, [user])

  function addMessage(ticketId: string, msg: SupportTicket['messages'][number]) {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId && !t.messages.some((m) => m.id === msg.id) ? { ...t, messages: [...t.messages, msg] } : t)),
    )
  }

  useEffect(() => {
    if (!isSupabase || !user) return
    const channel = supabase!
      .channel(`support-user-${user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'support_messages' }, (payload) => {
        const msg = rowToMessage(payload.new as MessageRow)
        addMessage(msg.ticketId, msg)
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'support_tickets' }, (payload) => {
        const row = payload.new as TicketRow
        if (row.hidden_by_user) {
          setTickets((prev) => prev.filter((t) => t.id !== row.id))
          return
        }
        setTickets((prev) => prev.map((t) => (t.id === row.id ? { ...t, status: row.status, title: row.title } : t)))
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'support_tickets' }, (payload) => {
        const oldId = (payload.old as { id: string }).id
        setTickets((prev) => prev.filter((t) => t.id !== oldId))
      })
      .subscribe()
    return () => {
      supabase!.removeChannel(channel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  async function handleSend(e: FormEvent) {
    e.preventDefault()
    if (!user || !title.trim() || !message.trim()) return
    setSending(true)
    try {
      const ticket = await createTicket(user, title.trim(), message.trim())
      setTickets((prev) => [ticket, ...prev])
      setTitle('')
      setMessage('')
      setModalOpen(false)
      toast('Mensagem enviada ao suporte.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível enviar sua mensagem.', 'error')
    } finally {
      setSending(false)
    }
  }

  async function handleSendMessage(ticketId: string, text: string) {
    if (!user) return
    try {
      const msg = await sendMessage(ticketId, { id: user.id, name: user.name, avatarUrl: user.avatarUrl }, text, false)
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
      await deleteTicket(deleting.id, false)
      setTickets((prev) => prev.filter((t) => t.id !== deleting.id))
      setDeleting(null)
      toast('Chamado excluído.', 'error')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível excluir o chamado.', 'error')
    }
  }

  const open = tickets.filter((t) => t.status === 'aberto').length

  return (
    <Page>
      <PageCall name="Suporte" arg={user?.name.split(' ')[0] ?? ''}>
        <span aria-live="polite">{open > 0 ? `${open} ${open === 1 ? 'conversa aberta' : 'conversas abertas'}` : 'como podemos ajudar?'}</span>
      </PageCall>

      <ul className="pg-calls" data-stack>
        <li style={{ '--n': 0 } as CSSProperties}>
          <button type="button" onClick={() => setModalOpen(true)}>
            <span>
              Mensagem(<i>sua dúvida</i>)
            </span>
            <span>= resposta por aqui</span>
          </button>
        </li>
        <li style={{ '--n': 1 } as CSSProperties}>
          <a href={SALES_WHATSAPP_URL} target="_blank" rel="noreferrer">
            <span>
              WhatsApp(<i>conversa</i>)
            </span>
            <span>= resposta no celular</span>
          </a>
        </li>
      </ul>

      {loadingTickets ? (
        <RowsWaiting rows={2} />
      ) : (
        tickets.length > 0 && (
          <Part
            title={
              <>
                Chamados(<i>meus</i>)
              </>
            }
          >
        <ul className="pg-rows">
          {tickets.map((ticket) => (
            <TicketLine
              key={ticket.id}
              ticket={ticket}
              onSend={(text) => handleSendMessage(ticket.id, text)}
              onCloseTicket={() => handleCloseTicket(ticket.id)}
              onDelete={() => setDeleting(ticket)}
            />
          ))}
        </ul>
          </Part>
        )
      )}

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setTitle('')
          setMessage('')
        }}
        title="Mensagem ao suporte"
      >
        <form onSubmit={handleSend} className="space-y-6">
          <Input
            required
            label="Título"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onFocus={scrollSubmitIntoView}
            placeholder="Erro ao enviar aviso"
          />
          <Textarea
            required
            label="Sua mensagem"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onFocus={scrollSubmitIntoView}
            rows={4}
            placeholder="Conte o que está acontecendo"
          />
          <div className="flex justify-end">
            <Button ref={submitBtnRef} type="submit" disabled={sending || !title.trim() || !message.trim()}>
              {sending ? 'Enviando...' : 'Enviar mensagem'}
            </Button>
          </div>
        </form>
      </Modal>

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
