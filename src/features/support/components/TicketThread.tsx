import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { Button, Textarea } from '../../../components/ui'
import { isSupabase } from '../../../lib/dataSource'
import { supabase } from '../../../lib/supabaseClient'
import { shortDateTime } from '../../../lib/formatDate'
import type { SupportMessage } from '../types'
import './support.css'

const TYPING_BROADCAST_THROTTLE = 1500
const TYPING_HIDE_DELAY = 3000

interface TicketThreadProps {
  ticketId: string
  messages: SupportMessage[]
  viewerIsOwner: boolean
  onSend: (message: string) => Promise<void>
}

export function TicketThread({ ticketId, messages, viewerIsOwner, onSend }: TicketThreadProps) {
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [peerTyping, setPeerTyping] = useState(false)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const channelReadyRef = useRef(false)
  const lastTypingSentRef = useRef(0)
  const hideTypingTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const submitBtnRef = useRef<HTMLButtonElement>(null)

  // Same iOS Safari keyboard-overlay safety net as the "Enviar mensagem" modal — force the send
  // button into view shortly after the keyboard finishes animating in, in case it ends up hidden.
  function scrollSubmitIntoView() {
    setTimeout(() => submitBtnRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)
  }

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length, peerTyping])

  useEffect(() => {
    if (!isSupabase) return
    channelReadyRef.current = false
    const channel = supabase!
      .channel(`support-typing-${ticketId}`)
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (payload.isOwner === viewerIsOwner) return
        setPeerTyping(true)
        clearTimeout(hideTypingTimeoutRef.current)
        hideTypingTimeoutRef.current = setTimeout(() => setPeerTyping(false), TYPING_HIDE_DELAY)
      })
      .subscribe((status) => {
        channelReadyRef.current = status === 'SUBSCRIBED'
      })
    channelRef.current = channel
    return () => {
      clearTimeout(hideTypingTimeoutRef.current)
      channelReadyRef.current = false
      supabase!.removeChannel(channel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId])

  function handleDraftChange(value: string) {
    setDraft(value)
    if (!isSupabase || !channelReadyRef.current) return
    const now = Date.now()
    if (now - lastTypingSentRef.current > TYPING_BROADCAST_THROTTLE) {
      lastTypingSentRef.current = now
      channelRef.current?.send({ type: 'broadcast', event: 'typing', payload: { isOwner: viewerIsOwner } })
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!draft.trim() || sending) return
    setSending(true)
    try {
      await onSend(draft.trim())
      setDraft('')
    } finally {
      setSending(false)
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      if (!draft.trim() || sending) return
      setSending(true)
      onSend(draft.trim())
        .then(() => setDraft(''))
        .finally(() => setSending(false))
    }
  }

  return (
    <div className="thread">
      <div ref={scrollRef} className="thread-list">
        <AnimatePresence initial={false}>
          {messages.map((m) => {
            const own = !m.isSystem && m.isOwner === viewerIsOwner
            return (
              <motion.div key={m.id} layout="position" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} data-own={own} data-system={m.isSystem}>
                <p>{m.message}</p>
                {!m.isSystem && (
                  <small>
                    {own ? 'você' : m.senderName}, {shortDateTime(m.createdAt)}
                  </small>
                )}
              </motion.div>
            )
          })}
          {peerTyping && (
            <motion.div key="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} data-system>
              <p>escrevendo</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
        <div className="min-w-0 flex-1">
          <Textarea
            label="Responder"
            value={draft}
            onChange={(e) => handleDraftChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={scrollSubmitIntoView}
            rows={1}
            enterKeyHint="send"
          />
        </div>
        <Button ref={submitBtnRef} type="submit" disabled={sending || !draft.trim()} className="shrink-0 self-start sm:self-end">
          {sending ? 'Enviando...' : 'Enviar'}
        </Button>
      </form>
    </div>
  )
}
