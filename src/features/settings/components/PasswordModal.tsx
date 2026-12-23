import { useState, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Button, Input, Modal, useToast } from '../../../components/ui'
import { supabase } from '../../../lib/supabaseClient'
import { isPasswordValid, PasswordRequirements } from '../../auth/components/PasswordRequirements'

export function PasswordModal({ email, open, onClose }: { email: string; open: boolean; onClose: () => void }) {
  const { toast } = useToast()
  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!isPasswordValid(password)) {
      toast('A senha não atende aos requisitos mínimos.', 'error')
      return
    }
    if (password !== confirmPassword) {
      toast('As senhas não coincidem.', 'error')
      return
    }
    setSaving(true)
    try {
      if (!supabase) throw new Error('A troca de senha não está disponível na demonstração.')
      // Anyone with an open session could otherwise set a brand-new password with zero proof of
      // knowing the current one (e.g. a shared/unlocked device) — re-authenticating first closes
      // that gap without needing any new infra (no email/SMTP dependency).
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password: currentPassword })
      if (signInError) throw new Error('Senha atual incorreta.')
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw new Error(error.message)
      setCurrentPassword('')
      setPassword('')
      setConfirmPassword('')
      toast('Senha atualizada.')
      onClose()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível atualizar a senha.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const type = visible ? 'text' : 'password'
  const eye = (
    <button
      type="button"
      onClick={() => setVisible((v) => !v)}
      aria-label={visible ? 'Ocultar senhas' : 'Mostrar senhas'}
      className="rounded-sm p-1.5 text-text-muted hover:text-text-primary"
    >
      {visible ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  )

  return (
    <Modal open={open} onClose={onClose} title="Trocar senha">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Senha atual"
          type={type}
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          endAdornment={eye}
        />
        <div className="flex flex-col gap-1.5">
          <Input label="Nova senha" type={type} autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
          <PasswordRequirements password={password} />
        </div>
        <Input
          label="Confirmar nova senha"
          type={type}
          autoComplete="new-password"
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={saving || !currentPassword || !password || !confirmPassword}>
            {saving ? 'Salvando...' : 'Trocar senha'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
