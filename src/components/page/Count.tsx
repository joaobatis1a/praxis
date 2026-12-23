import { useEffect, useRef, useState } from 'react'
import { animate } from 'framer-motion'

/** A number that walks from the last value to the next one. */
export function Count({ value }: { value: number }) {
  const [shown, setShown] = useState(value)
  const last = useRef(0)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      last.current = value
      setShown(value)
      return
    }
    const run = animate(last.current, value, {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        last.current = v
        setShown(Math.round(v))
      },
    })
    return () => run.stop()
  }, [value])

  return <span className="pg-num">{shown}</span>
}

/** "1 pessoa", "2 pessoas": the number walks, the noun follows the real value. */
export function Counted({ value, one, many }: { value: number; one: string; many: string }) {
  return (
    <span>
      <Count value={value} /> {value === 1 ? one : many}
    </span>
  )
}
