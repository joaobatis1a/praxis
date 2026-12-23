import { useEffect, useRef } from 'react'

const TAU = Math.PI * 2
const DRIFT = 24
const REACH = 300
/** room the dots leave around small text */
const MARGIN = 12

interface Dot {
  /** the place it has in line */
  x: number
  y: number
  /** how far from it the dot wanders while loose */
  dx: number
  dy: number
  phase: number
  pace: number
  loose: number
  near: number
  hidden: number
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const smooth = (n: number) => n * n * (3 - 2 * n)
const mix = (a: number, b: number, n: number) => a + (b - a) * n

/** Same numbers every time, so the dots of the site and of the login are the same dots. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function lineUp(width: number, height: number): Dot[] {
  const random = seeded(7)
  const gap = width < 700 ? 38 : 54
  const columns = Math.ceil(width / gap) + 1
  const left = (width - (columns - 1) * gap) / 2
  const dots: Dot[] = []
  for (let y = gap / 2; y < height + gap; y += gap) {
    for (let c = 0; c < columns; c++) {
      dots.push({
        x: left + c * gap,
        y,
        dx: (random() - 0.5) * gap * 5,
        dy: (random() - 0.5) * gap * 5,
        phase: random() * TAU,
        pace: 0.035 + random() * 0.05,
        loose: 1,
        near: 0,
        hidden: 0,
      })
    }
  }
  return dots
}

/** What the elements marked `fx-quiet` have written on screen right now. */
function writtenBoxes(elements: HTMLCollectionOf<Element>, range: Range, height: number) {
  const boxes: DOMRect[] = []
  for (const element of elements) {
    const { top, bottom } = element.getBoundingClientRect()
    if (bottom < 0 || top > height) continue
    range.selectNodeContents(element)
    boxes.push(range.getBoundingClientRect())
  }
  return boxes
}

/**
 * Loose dots that come together as the page arrives, from the bottom up, and sooner around the mouse.
 * They make room for small text: put `fx-quiet` on it and no dot lands between its letters.
 */
export function Dots({ tone }: { tone?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const fading = useRef(1)

  // the colour fades with the page, so it is read again only until the tone has settled
  useEffect(() => {
    fading.current = performance.now() + 1400
  }, [tone])

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const quiet = document.getElementsByClassName('fx-quiet')
    const range = document.createRange()
    const mouse = { x: 0, y: 0, toX: 0, toY: 0, on: 0, inside: false }
    let dots: Dot[] = []
    let width = 0
    let height = 0
    let frame = 0
    let start = 0

    const fit = () => {
      if (el.clientWidth === width && el.clientHeight === height) return
      width = el.clientWidth
      height = el.clientHeight
      const scale = Math.min(2, devicePixelRatio)
      el.width = width * scale
      el.height = height * scale
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      const before = dots[0]?.loose
      dots = lineUp(width, height)
      if (before === 0 || still) for (const d of dots) d.loose = 0
      // resizing a canvas wipes its colour
      fading.current ||= 1
    }

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      start ||= now
      const t = still ? 0 : now / 1000
      if (fading.current) {
        ctx.fillStyle = getComputedStyle(el).color
        if (now > fading.current) fading.current = 0
      }
      const edge = height * (1.35 - ((now - start) / 1000) * 0.85)
      mouse.x += (mouse.toX - mouse.x) * 0.16
      mouse.y += (mouse.toY - mouse.y) * 0.16
      mouse.on += ((mouse.inside ? 1 : 0) - mouse.on) * 0.06
      const boxes = writtenBoxes(quiet, range, height)
      ctx.clearRect(0, 0, width, height)
      for (const d of dots) {
        const loose = still ? 0 : clamp((edge - d.y) / (height * 0.5) + 0.3)
        d.loose += (loose - d.loose) * d.pace
        if (Math.abs(loose - d.loose) < 0.001) d.loose = loose
        const near = mouse.on * clamp(1 - Math.hypot(d.x - mouse.x, d.y - mouse.y) / REACH)
        d.near += (near - d.near) * 0.08
        const close = smooth(clamp(d.near * 1.7))
        const away = smooth(d.loose) * (1 - close)
        const wave = Math.max(0, Math.sin(d.x * 0.006 + d.y * 0.004 - t * 0.7)) * (1 - away) * (still ? 0 : 1)
        const x = d.x + away * (d.dx + Math.sin(t * 0.38 + d.phase) * DRIFT)
        const y = d.y + away * (d.dy + Math.cos(t * 0.31 + d.phase * 1.7) * DRIFT)
        const written = boxes.some((b) => x > b.left - MARGIN && x < b.right + MARGIN && y > b.top - MARGIN && y < b.bottom + MARGIN)
        d.hidden += (Number(written) - d.hidden) * 0.14
        if (d.hidden > 0.97) continue
        ctx.globalAlpha = clamp(mix(0.26, 0.4, away) + wave * 0.26 + close * 0.34) * (1 - d.hidden)
        ctx.beginPath()
        ctx.arc(x, y, mix(1.9, 2.6, away) + wave * 1.2 + close * 0.9, 0, TAU)
        ctx.fill()
      }
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || still) return
      mouse.toX = e.clientX
      mouse.toY = e.clientY
      if (!mouse.inside && mouse.on < 0.05) {
        mouse.x = e.clientX
        mouse.y = e.clientY
      }
      mouse.inside = true
    }
    const leave = () => {
      mouse.inside = false
    }

    fit()
    frame = requestAnimationFrame(draw)
    addEventListener('resize', fit)
    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('mouseleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('resize', fit)
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('mouseleave', leave)
    }
  }, [])

  return <canvas ref={canvas} aria-hidden className="fx-dots" />
}
