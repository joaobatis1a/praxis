import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button, Textarea } from '../../../components/ui'
import { shortDateTime } from '../../../lib/formatDate'
import type { Notice } from '../../../mocks/notices'
import './notices.css'

const ease = [0.22, 1, 0.36, 1] as const

interface NoticeRowProps {
  index: number
  notice: Notice
  variant: 'received' | 'sent'
  onMarkRead?: () => void
  onDelete: () => void
  onReply?: (text: string) => Promise<void> | void
  ref?: React.Ref<HTMLLIElement>
}

/** The message is the line; its reply is what it returned. */
export function NoticeRow({ index, notice, variant, onMarkRead, onDelete, onReply, ref }: NoticeRowProps) {
  const received = variant === 'received'
  const [replying, setReplying] = useState(false)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  async function send() {
    if (!onReply || !text.trim() || sending) return
    setSending(true)
    try {
      await onReply(text.trim())
      setReplying(false)
      setText('')
    } catch {
      // the page already said what went wrong; the text stays here to try again
    } finally {
      setSending(false)
    }
  }

  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease, delay: Math.min(index, 9) * 0.05 } }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ layout: { duration: 0.5, ease } }}
      className="notice"
      data-read={received && notice.read}
    >
      <div className="notice-top">
        <span>{notice.procedureTitle}</span>
        <span>
          {received && !notice.read && <b>não lido</b>}
          {!received && <b data-quiet={!notice.read}>{notice.read ? 'lido' : 'aguardando leitura'}</b>}
          {shortDateTime(notice.createdAt)}
        </span>
      </div>
      <p className="notice-text">{notice.description}</p>
      {notice.reply && (
        <p className="notice-reply">
          <span aria-hidden>=</span> {notice.reply} <small>{received ? 'sua resposta' : notice.recipientLabel}</small>
        </p>
      )}

      {replying ? (
        <form
          className="mt-4 max-w-2xl"
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
        >
          <Textarea
            autoFocus
            label={`Resposta para ${notice.authorName}`}
            value={text}
            rows={2}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setReplying(false)
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send()
            }}
          />
          <div className="mt-4 flex items-center gap-6">
            <Button type="submit" disabled={sending || !text.trim()}>
              {sending ? 'Enviando...' : 'Enviar resposta'}
            </Button>
            <button type="button" className="pg-do" onClick={() => setReplying(false)} disabled={sending}>
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <div className="notice-foot">
          <span>
            {received ? notice.authorName : 'Você'} para {notice.recipientLabel}
          </span>
          <div>
            {received && !notice.reply && onReply && (
              <button type="button" className="pg-do" onClick={() => setReplying(true)}>
                Responder
              </button>
            )}
            {received && !notice.read && onMarkRead && (
              <button type="button" className="pg-do" onClick={onMarkRead}>
                Marcar como lido
              </button>
            )}
            <button type="button" className="pg-do" data-danger onClick={onDelete}>
              Excluir
            </button>
          </div>
        </div>
      )}
    </motion.li>
  )
}
