import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/** Counts 0..length-1 while `active`; stops for good once `stop` is true. */
export function useCycle(length: number, ms: number, active: boolean, stop = false) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (!active || stop || reduced) return
    const id = setInterval(() => setIndex((i) => (i + 1) % length), ms)
    return () => clearInterval(id)
  }, [length, ms, active, stop, reduced])
  return [index, setIndex] as const
}

/** The section under the middle of the window: its tone paints the page, its argument fills the logo.
 * A module is a section inside a section, so the innermost one names the logo. */
export function useCurrentSection() {
  const [current, setCurrent] = useState({ tone: 'night', arg: 'x' })
  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const middle = innerHeight * 0.55
      let tone: string | undefined
      let arg: string | undefined
      for (const el of document.querySelectorAll<HTMLElement>('[data-arg]')) {
        const box = el.getBoundingClientRect()
        if (box.top > middle || box.bottom <= middle) continue
        tone = el.dataset.tone ?? tone
        arg = el.dataset.arg
      }
      if (tone && arg) {
        const next = { tone, arg }
        setCurrent((c) => (c.tone === next.tone && c.arg === next.arg ? c : next))
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
    }
  }, [])
  return current
}
