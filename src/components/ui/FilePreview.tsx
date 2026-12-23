import { useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'

interface FilePreviewProps {
  kind: 'video' | 'image' | 'pdf'
  url: string
  name?: string
}

/** Video plays in place; an image or a PDF opens over the whole screen. */
export function FilePreview({ kind, url, name }: FilePreviewProps) {
  const [open, setOpen] = useState(false)

  if (kind === 'video') return <video key={url} src={url} controls className="mt-7 aspect-video w-full rounded-md bg-black" />

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative mt-7 block w-full overflow-hidden rounded-md bg-surface-hover"
        aria-label={kind === 'image' ? 'Ver imagem em tamanho maior' : 'Ver PDF completo'}
      >
        {kind === 'image' ? (
          <img key={url} src={url} alt={name} className="max-h-96 w-full object-contain" />
        ) : (
          <iframe key={url} src={url} title={name} tabIndex={-1} className="pointer-events-none h-80 w-full bg-white" />
        )}
        <span className="absolute inset-x-0 bottom-0 translate-y-full bg-[#2456dc] px-5 py-3 text-left text-lg font-semibold tracking-[-0.03em] text-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0">
          Ver em tela cheia
        </span>
      </button>
      {open &&
        createPortal(
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-label={name}
            className="fixed inset-0 z-[60] flex flex-col bg-[#070a12]/95 p-4 sm:p-8"
            onClick={() => setOpen(false)}
            onKeyDown={(e) => {
              if (e.key !== 'Escape') return
              e.preventDefault()
              setOpen(false)
            }}
          >
            <button autoFocus type="button" onClick={() => setOpen(false)} className="mb-4 self-end text-lg font-medium text-white/75 transition-colors hover:text-white">
              Fechar
            </button>
            {kind === 'image' ? (
              <img src={url} alt={name} className="m-auto min-h-0 max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
            ) : (
              <iframe src={url} title={name} className="mx-auto min-h-0 w-full max-w-5xl flex-1 rounded-md bg-white" />
            )}
          </motion.div>,
          document.body,
        )}
    </>
  )
}
