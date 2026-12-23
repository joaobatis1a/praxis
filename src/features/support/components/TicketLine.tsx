import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { SupportTicket } from '../types'
import { TicketThread } from './TicketThread'

interface TicketLineProps {
  ticket: SupportTicket
  /** seen from the maintenance inbox: says who wrote it */
  asOwner?: boolean
  onSend: (text: string) => Promise<void>
  onCloseTicket: () => void
  onDelete: () => void
}

const roleLabel: Record<SupportTicket['userRole'], string> = { admin: 'proprietário', gestor: 'gestor', colaborador: 'colaborador' }

/** A conversation as a line; opening it unrolls the messages below. */
export function TicketLine({ ticket, asOwner = false, onSend, onCloseTicket, onDelete }: TicketLineProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const isOpenTicket = ticket.status === 'aberto'

  return (
    <li className="border-b border-border py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-1">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} className="ticket-open">
          {open ? `(${ticket.title})` : ticket.title}
          {asOwner && (
            <small>
              {ticket.userName}, {roleLabel[ticket.userRole]}, {ticket.companyName}
              {ticket.companyNumber != null && ` (nº ${ticket.companyNumber})`}, {ticket.userEmail}
            </small>
          )}
        </button>
        <div className="flex flex-wrap items-baseline gap-x-6">
          <span className={isOpenTicket ? 'text-[1.05rem] font-semibold text-primary' : 'text-[1.05rem] text-text-muted'}>{ticket.status}</span>
          {isOpenTicket ? (
            <button type="button" className="pg-do" onClick={onCloseTicket} aria-label={`Encerrar ${ticket.title}`}>
              Encerrar
            </button>
          ) : (
            <button type="button" className="pg-do" data-danger onClick={onDelete} aria-label={`Excluir ${ticket.title}`}>
              Excluir
            </button>
          )}
        </div>
      </div>
      <div id={id}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <TicketThread ticketId={ticket.id} messages={ticket.messages} viewerIsOwner={asOwner} onSend={onSend} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  )
}
