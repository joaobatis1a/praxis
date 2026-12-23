import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'
import './field.css'

// A lighter, dropdown-scoped entrance than the shared grid staggerContainer/staggerItem
// (src/lib/motionVariants.ts) — that pair moves each item in from y:24/scale:0.94 with a
// bouncy spring, which is right for a page of cards but reads as a misaligned/glitchy
// dropdown when applied to a small 2-3 item option list: each row visibly slides up and
// overshoots into place right after opening. Options just fade in, in place, instead.
const optionListVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.025 } },
}
const optionItemVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.1 } },
}

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  className?: string
  triggerClassName?: string
  /** marks the trigger while it narrows what is shown */
  chosen?: boolean
  'aria-label'?: string
}

interface Position {
  left: number
  width: number
  openUpward: boolean
  top: number
  maxHeight: number
}

const LIST_MAX_HEIGHT = 320
const MIN_LIST_HEIGHT = 160
const GAP = 6
const VIEWPORT_MARGIN = 12

export function Select({ value, onChange, options, className, triggerClassName, chosen, ...rest }: SelectProps) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<Position | null>(null)
  const [minTriggerWidth, setMinTriggerWidth] = useState<number>()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const selected = options.find((o) => o.value === value)

  // The trigger button otherwise sizes itself to whichever option's label is currently selected —
  // pick a short one ("Gestor") and it shrinks, then the dropdown (which copies the trigger's
  // width) is too narrow for longer labels the next time it opens, clipping them. Measure every
  // option's rendered width once and lock the trigger to the widest, so it stays one fixed size
  // no matter what's selected.
  useLayoutEffect(() => {
    const container = measureRef.current
    if (!container) return
    let max = 0
    for (const child of Array.from(container.children)) {
      max = Math.max(max, (child as HTMLElement).offsetWidth)
    }
    setMinTriggerWidth(max > 0 ? max + 56 : undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.map((o) => o.label).join('|')])

  function computePosition() {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const spaceAbove = rect.top
    const openUpward = spaceBelow < LIST_MAX_HEIGHT && spaceAbove > spaceBelow
    const available = (openUpward ? spaceAbove : spaceBelow) - GAP - VIEWPORT_MARGIN
    const width = Math.max(rect.width, minTriggerWidth ?? 0)
    setPosition({
      left: Math.max(VIEWPORT_MARGIN, Math.min(rect.left, window.innerWidth - width - VIEWPORT_MARGIN)),
      width,
      openUpward,
      top: openUpward ? rect.top - GAP : rect.bottom + GAP,
      maxHeight: Math.max(MIN_LIST_HEIGHT, Math.min(LIST_MAX_HEIGHT, available)),
    })
  }

  function toggleOpen() {
    setOpen((v) => {
      const next = !v
      if (next) computePosition()
      return next
    })
  }

  useEffect(() => {
    if (!open) return
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node
      if (rootRef.current?.contains(target) || listRef.current?.contains(target)) return
      setOpen(false)
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      e.preventDefault() // the dialog behind stays open
      setOpen(false)
      triggerRef.current?.focus()
    }
    function onScroll(e: Event) {
      // scrolling the open option list itself shouldn't close it — only scrolling
      // something behind/outside it (which would leave the list floating in the wrong spot)
      const target = e.target as Node
      if (listRef.current?.contains(target)) return
      setOpen(false)
    }
    function onResize() {
      setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <div ref={measureRef} aria-hidden className="pointer-events-none absolute -z-10 opacity-0" style={{ whiteSpace: 'nowrap', top: -9999, left: -9999 }}>
        {options.map((option) => (
          <div key={option.value} className="text-lg">
            ({option.label})
          </div>
        ))}
      </div>
      <motion.button
        ref={triggerRef}
        type="button"
        onClick={toggleOpen}
        aria-haspopup="listbox"
        aria-expanded={open}
        data-chosen={chosen}
        aria-label={rest['aria-label']}
        style={minTriggerWidth ? { minWidth: minTriggerWidth } : undefined}
        className={cn('field flex w-auto items-center gap-2 text-left focus-visible:outline-none', triggerClassName)}
      >
        <span>{selected?.label ?? 'Selecionar'}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="ml-auto shrink-0 opacity-60"
        >
          <ChevronDown size={17} strokeWidth={2.4} />
        </motion.span>
      </motion.button>

      {createPortal(
        <AnimatePresence>
          {open && position && (
            <motion.ul
              ref={listRef}
              role="listbox"
              variants={optionListVariants}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              style={{
                position: 'fixed',
                left: position.left,
                width: position.width,
                maxHeight: position.maxHeight,
                ...(position.openUpward ? { bottom: window.innerHeight - position.top } : { top: position.top }),
              }}
              className="z-50 overflow-y-auto rounded-md border border-border-strong bg-background py-2 shadow-[var(--shadow-level-2)]"
            >
              {options.map((option) => {
                const isSelected = option.value === value
                return (
                  <motion.li key={option.value} variants={optionItemVariants} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(option.value)
                        setOpen(false)
                      }}
                      className={cn(
                        'w-full px-4 py-2 text-left text-lg font-medium leading-snug tracking-[-0.025em] transition-colors focus-visible:bg-surface-hover focus-visible:outline-none',
                        isSelected ? 'text-primary' : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary',
                      )}
                    >
                      {isSelected ? `(${option.label})` : option.label}
                    </button>
                  </motion.li>
                )
              })}
            </motion.ul>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  )
}
