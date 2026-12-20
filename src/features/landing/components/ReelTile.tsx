import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

// One tile of the footer ribbon: a small still first, the clip only when the tile is about to be seen.
// It plays while at least a third of it is on screen and pauses otherwise, so a ribbon of many
// recordings never decodes more than a handful at once.
export function ReelTile({ video, tile }: { video: string; tile: string }) {
  const box = useRef<HTMLDivElement>(null)
  const el = useRef<HTMLVideoElement>(null)
  const near = useInView(box, { margin: '200px 320px 200px 320px' })
  const visible = useInView(box, { amount: 0.35 })
  const reduced = useReducedMotion()
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (near && !reduced) setArmed(true)
  }, [near, reduced])

  useEffect(() => {
    const v = el.current
    if (!v) return
    if (visible && !reduced) v.play().catch(() => {})
    else v.pause()
  }, [visible, reduced, armed])

  return (
    <div ref={box} className="relative aspect-[16/10] w-full overflow-hidden bg-[#0b1220]">
      <img src={tile} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      {armed && <video ref={el} src={video} muted loop playsInline preload="auto" className="absolute inset-0 h-full w-full object-cover" />}
    </div>
  )
}
