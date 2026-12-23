import { useRef, useState, type DragEvent, type ReactNode } from 'react'

interface FilePickProps {
  children: ReactNode
  multiple?: boolean
  disabled?: boolean
  onPick: (files: FileList) => void
}

/** The place to send files: click to choose, or drop them on it. */
export function FilePick({ children, multiple, disabled, onPick }: FilePickProps) {
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    setOver(false)
    if (e.dataTransfer.files.length > 0) onPick(e.dataTransfer.files)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={handleDrop}
        disabled={disabled}
        data-over={over}
        className="file-pick"
      >
        {over ? 'Pode soltar' : children}
      </button>
      <input
        ref={input}
        type="file"
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onPick(e.target.files)
          e.target.value = ''
        }}
      />
    </>
  )
}

/** A chosen file, with the way out. */
export function PickedFile({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <div className="file-picked">
      <span>{name}</span>
      <button type="button" className="pg-do" data-danger onClick={onRemove} aria-label={`Remover ${name}`}>
        Remover
      </button>
    </div>
  )
}
