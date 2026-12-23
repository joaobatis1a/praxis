import { AnimatePresence, motion } from 'framer-motion'
import { Field } from './Input'

export interface ExternalLinkValue {
  label: string
  url: string
}

interface ExternalLinksFieldProps {
  value: ExternalLinkValue[]
  onChange: (next: ExternalLinkValue[]) => void
}

export function ExternalLinksField({ value, onChange }: ExternalLinksFieldProps) {
  function updateLink(index: number, patch: Partial<ExternalLinkValue>) {
    onChange(value.map((link, i) => (i === index ? { ...link, ...patch } : link)))
  }

  return (
    <Field label="Links externos (opcional)" hint={value.length > 0 ? 'Bom para vídeos grandes ou arquivos guardados fora do Praxis.' : undefined}>
      <AnimatePresence initial={false}>
        {value.map((link, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-x-4 overflow-hidden pb-1"
          >
            <input
              value={link.label}
              onChange={(e) => updateLink(i, { label: e.target.value })}
              placeholder="Nome do link"
              aria-label="Nome do link"
              className="field min-w-32 flex-1"
            />
            <input
              type="url"
              value={link.url}
              onChange={(e) => updateLink(i, { url: e.target.value })}
              placeholder="https://"
              aria-label="Endereço do link"
              className="field min-w-40 flex-[1.6]"
            />
            <button type="button" className="pg-do" data-danger onClick={() => onChange(value.filter((_, at) => at !== i))}>
              Remover
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
      <button type="button" className="pg-do self-start" onClick={() => onChange([...value, { label: '', url: '' }])}>
        Adicionar link
      </button>
    </Field>
  )
}
