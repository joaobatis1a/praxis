import { useRef, useState, type DragEvent } from 'react'
import { ImageCropModal, Modal, useToast } from '../../../components/ui'
import { initialsOf } from '../../../lib/initials'

interface PhotoFieldProps {
  name: string
  avatarUrl?: string | null
  onUpload: (file: File) => Promise<string>
  onRemove: () => Promise<void>
  onUpdated: (avatarUrl: string | null) => void
}

/** The photo is the button: pointing at it turns the initials into what a click does. Dropping an image works too. */
export function PhotoField({ name, avatarUrl, onUpload, onRemove, onUpdated }: PhotoFieldProps) {
  const { toast } = useToast()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const [viewing, setViewing] = useState(false)
  const [cropFile, setCropFile] = useState<File | null>(null)

  function choose(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast('Escolha um arquivo de imagem.', 'error')
      return
    }
    setCropFile(file)
  }

  async function run(action: () => Promise<string | null>, done: string, failed: string) {
    setBusy(true)
    try {
      onUpdated(await action())
      toast(done)
    } catch (err) {
      toast(err instanceof Error ? err.message : failed, 'error')
    } finally {
      setBusy(false)
    }
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    setOver(false)
    choose(e.dataTransfer.files[0])
  }

  const word = busy ? 'Enviando' : over ? 'Pode soltar' : avatarUrl ? 'Trocar foto' : 'Enviar foto'

  return (
    <div className="pf-photo">
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={handleDrop}
        disabled={busy}
        data-over={over || busy}
        aria-label={avatarUrl ? 'Trocar foto' : 'Enviar foto'}
      >
        {avatarUrl ? <img src={avatarUrl} alt="" /> : <span aria-hidden>{initialsOf(name)}</span>}
        <span aria-hidden className="pf-photo-word">
          {word}
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          choose(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <div className="pf-photo-actions">
        <button type="button" className="pf-touch-only" onClick={() => input.current?.click()} disabled={busy}>
          {avatarUrl ? 'Trocar foto' : 'Enviar foto'}
        </button>
        {avatarUrl && (
          <>
            <button type="button" onClick={() => setViewing(true)}>
              Ver
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                run(
                  async () => {
                    await onRemove()
                    return null
                  },
                  'Foto removida.',
                  'Não foi possível remover a foto.',
                )
              }
            >
              Remover
            </button>
          </>
        )}
      </div>

      <Modal open={viewing} onClose={() => setViewing(false)} title="Foto de perfil">
        {avatarUrl && <img src={avatarUrl} alt={name} className="mx-auto max-h-[60vh] w-auto rounded-md object-contain" />}
      </Modal>
      <ImageCropModal
        file={cropFile}
        open={!!cropFile}
        onCancel={() => setCropFile(null)}
        onConfirm={(file) => {
          setCropFile(null)
          run(() => onUpload(file), 'Foto atualizada.', 'Não foi possível enviar a foto.')
        }}
        shape="circle"
        title="Ajustar foto de perfil"
      />
    </div>
  )
}
