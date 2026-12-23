import { useRef, useState } from 'react'
import { ImageCropModal, Modal, useToast } from '../../../components/ui'
import { removeCompanyLogo, uploadCompanyLogo } from '../api'

interface LogoFieldProps {
  companyId: string
  logoUrl: string | null
  onUpdated: (logoUrl: string | null) => void
}

export function LogoField({ companyId, logoUrl, onUpdated }: LogoFieldProps) {
  const { toast } = useToast()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [viewing, setViewing] = useState(false)
  const [cropFile, setCropFile] = useState<File | null>(null)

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

  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
      {logoUrl && <img src={logoUrl} alt="Logo da empresa" className="h-16 w-auto max-w-48 object-contain" />}
      <button type="button" className="pg-do" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? 'Enviando' : logoUrl ? 'Trocar logo' : 'Enviar a logo da empresa'}
      </button>
      {logoUrl && (
        <>
          <button type="button" className="pg-do" onClick={() => setViewing(true)}>
            Ver logo
          </button>
          <button
            type="button"
            className="pg-do"
            data-danger
            disabled={busy}
            onClick={() => run(async () => (await removeCompanyLogo(companyId), null), 'Logo removida.', 'Não foi possível remover a logo.')}
          >
            Remover logo
          </button>
        </>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) setCropFile(file)
        }}
      />
      <Modal open={viewing} onClose={() => setViewing(false)} title="Logo da empresa">
        {logoUrl && <img src={logoUrl} alt="Logo da empresa" className="mx-auto max-h-[60vh] w-auto object-contain" />}
      </Modal>
      <ImageCropModal
        file={cropFile}
        open={!!cropFile}
        onCancel={() => setCropFile(null)}
        onConfirm={(file) => {
          setCropFile(null)
          run(() => uploadCompanyLogo(companyId, file), 'Logo atualizada.', 'Não foi possível enviar a logo.')
        }}
        shape="square"
        title="Ajustar logo da empresa"
      />
    </div>
  )
}
