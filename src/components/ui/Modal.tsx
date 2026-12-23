import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '../../lib/cn'

export interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  children?: ReactNode
  className?: string
  /** Extra button(s) rendered next to the close button, guaranteed to align with it (e.g. a favorite toggle). */
  headerAction?: ReactNode
  /** opens as a full-height sheet on the right, for reading; the centred dialog is for answering */
  side?: boolean
  /** name for screen readers when there is no visible `title` */
  label?: string
}

const ease = [0.22, 1, 0.36, 1] as const

// open dialogs, oldest first: only the one on top answers to Esc, and the page stays inert until the last one closes
const stack: symbol[] = []

export function Modal({ open, onClose, title, description, children, className, headerAction, side, label }: ModalProps) {
  const panel = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const me = Symbol('modal')
    const root = document.getElementById('root')
    const before = document.activeElement as HTMLElement | null
    stack.push(me)
    root?.setAttribute('inert', '')
    document.body.style.overflow = 'hidden'
    if (!panel.current?.contains(document.activeElement)) {
      // a form starts at its first field, except on touch, where the keyboard would cover it
      const field = !side && matchMedia('(hover: hover)').matches ? panel.current?.querySelector<HTMLElement>('input.field, textarea.field') : null
      ;(field ?? panel.current)?.focus({ preventScroll: true })
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && stack.at(-1) === me) close.current()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      stack.splice(stack.indexOf(me), 1)
      if (stack.length === 0) {
        root?.removeAttribute('inert')
        document.body.style.overflow = ''
      }
      if (before?.isConnected) before.focus({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={cn('fixed inset-0 z-50 flex', side ? 'justify-end' : 'items-center justify-center p-4')}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-[#070a12]/60"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={panel}
            tabIndex={-1}
            initial={side ? { x: '100%' } : { opacity: 0, y: 28 }}
            animate={side ? { x: 0 } : { opacity: 1, y: 0 }}
            exit={side ? { x: '100%', transition: { duration: 0.35, ease: [0.5, 0, 0.75, 0] } } : { opacity: 0, y: 14, transition: { duration: 0.18 } }}
            transition={{ duration: side ? 0.6 : 0.45, ease }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? 'modal-title' : undefined}
            aria-label={title ? undefined : label}
            className={cn(
              'sheet relative flex w-full flex-col bg-background outline-none',
              side ? 'h-dvh max-w-[44rem]' : 'max-h-[88dvh] max-w-lg overflow-hidden rounded-md',
              className,
            )}
          >
            <div
              className={cn(
                'min-h-0 flex-1 overflow-y-auto [container-type:inline-size]',
                side
                  ? 'px-[var(--pad)] pt-5 [--pad:1.25rem] sm:pt-8 sm:[--pad:2.75rem]'
                  : 'px-[var(--pad)] pb-6 pt-6 [--pad:1.25rem] sm:pb-8 sm:pt-8 sm:[--pad:2rem]',
              )}
            >
              <div className={cn('flex items-start gap-6', side && 'mb-6 justify-end sm:mb-8')}>
                {!side && (
                  <div className="min-w-0 flex-1">
                    {title && (
                      <h2 id="modal-title" className="text-[1.75rem] font-bold leading-[1.15] tracking-[-0.045em] text-text-primary">
                        {title}
                      </h2>
                    )}
                    {description && <p className="mt-2 text-[1.05rem] leading-normal text-text-muted">{description}</p>}
                  </div>
                )}
                <div className="flex shrink-0 items-center gap-5">
                  {headerAction}
                  <button type="button" onClick={onClose} className="pg-do">
                    Fechar
                  </button>
                </div>
              </div>
              <div className={cn(!side && (title || description) && 'mt-6')}>{children}</div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
