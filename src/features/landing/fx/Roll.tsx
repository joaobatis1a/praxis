import { useEffect, useRef, useState } from 'react'

/** One word at a time, rolling upwards; the box eases to the width of the current word. */
export function Roll({ words, index, className = '' }: { words: string[]; index: number; className?: string }) {
  const box = useRef<HTMLSpanElement>(null)
  const [width, setWidth] = useState<number>()
  const [previous, setPrevious] = useState(-1)
  const last = useRef(index)

  useEffect(() => {
    if (last.current !== index) setPrevious(last.current)
    last.current = index
    const measure = () => {
      const word = box.current?.children[index] as HTMLElement | undefined
      if (word) setWidth(Math.ceil(word.getBoundingClientRect().width))
    }
    measure()
    document.fonts.ready.then(measure)
    addEventListener('resize', measure)
    return () => removeEventListener('resize', measure)
  }, [index, words])

  return (
    <span ref={box} className={`fx-roll ${className}`} style={{ width }}>
      {words.map((word, i) => (
        <span key={word} data-state={i === index ? 'on' : i === previous ? 'out' : 'wait'} aria-hidden={i !== index}>
          {word}
        </span>
      ))}
    </span>
  )
}
