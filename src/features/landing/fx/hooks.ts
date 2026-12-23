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

/** The section under the middle of the window: its tone paints the page, its argument fills the logo. */
export function useCurrentSection() {
  const [current, setCurrent] = useState({ tone: 'night', arg: 'x' })
  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const middle = innerHeight * 0.55
      for (const el of document.querySelectorAll<HTMLElement>('[data-tone]')) {
        const box = el.getBoundingClientRect()
        if (box.top <= middle && box.bottom > middle) {
          const next = { tone: el.dataset.tone ?? 'night', arg: el.dataset.arg ?? 'x' }
          setCurrent((c) => (c.tone === next.tone && c.arg === next.arg ? c : next))
          break
        }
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
