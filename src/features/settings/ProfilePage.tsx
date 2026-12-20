import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Award, Building2, Camera, Eye, EyeOff, Image, KeyRound, LayoutGrid, Save, Trash2, User as UserIcon } from 'lucide-react'
import { Avatar, Badge, Button, Card, ImageCropModal, Input, Modal, Select, useToast } from '../../components/ui'
import { supabase } from '../../lib/supabaseClient'
import { getUserDepartment } from '../../lib/userDepartment'
import type { Role } from '../auth/types'
import { useAuth } from '../auth/AuthContext'
import { isDemoEmail } from '../auth/demoAccounts'
import { isPasswordValid, PasswordRequirements } from '../auth/components/PasswordRequirements'
import { listDepartments } from '../departments/api'
import { getNavItemsForRole } from '../dashboard/navigation'
import { listCompletions } from '../procedures/api'
import { getCompany, removeAvatar, removeNoCompanyAvatar, updateProfile, uploadAvatar, uploadNoCompanyAvatar } from './api'

const roleLabels: Record<Role, string> = {
  admin: 'Proprietário',
  gestor: 'Gestor',
  colaborador: 'Colaborador',
}

function AvatarUploadField({
  name,
  avatarUrl,
  size = 72,
  onUpload,
  onRemove,
  onUpdated,
}: {
  name: string
  size?: number
  avatarUrl: string | null | undefined
  onUpload: (file: File) => Promise<string>
  onRemove: () => Promise<void>
  onUpdated: (avatarUrl: string | null) => void
}) {
  const { toast } = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [viewing, setViewing] = useState(false)
  const [cropFile, setCropFile] = useState<File | null>(null)

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setCropFile(file)
  }

  async function handleCropConfirm(file: File) {
    setCropFile(null)
    setUploading(true)
    try {
      const url = await onUpload(file)
      onUpdated(url)
      toast('Foto de perfil atualizada.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível enviar a foto.', 'error')
    } finally {
      setUploading(false)
    }
  }

  async function handleRemove() {
    setMenuOpen(false)
    setUploading(true)
    try {
      await onRemove()
      onUpdated(null)
      toast('Foto removida.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível remover a foto.', 'error')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <Avatar name={name} avatarUrl={avatarUrl} size={size} className="text-3xl" />
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          disabled={uploading}
          aria-label="Opções da foto de perfil"
          className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface-card bg-primary text-white transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-60"
        >
          <Camera size={12} />
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

        <AnimatePresence>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -8, transition: { duration: 0.12 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute left-0 top-full z-20 mt-2 w-44 rounded-lg border border-border bg-surface-card p-1.5 shadow-[var(--shadow-level-2)]"
              >
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setViewing(true)
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                  >
                    <Image size={16} />
                    Ver foto
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    inputRef.current?.click()
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                >
                  <Camera size={16} />
                  {avatarUrl ? 'Trocar foto' : 'Enviar foto'}
                </button>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={handleRemove}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-error hover:bg-error-bg"
                  >
                    <Trash2 size={16} />
                    Remover foto
                  </button>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      <Modal open={viewing} onClose={() => setViewing(false)} title="Foto de perfil">
        {avatarUrl && <img src={avatarUrl} alt={name} className="mx-auto max-h-[60vh] w-auto rounded-md object-contain" />}
      </Modal>

      <ImageCropModal
        file={cropFile}
        open={!!cropFile}
        onCancel={() => setCropFile(null)}
        onConfirm={handleCropConfirm}
        shape="circle"
        title="Ajustar foto de perfil"
      />
    </div>
  )
}

function ProfileHero({
  avatar,
  name,
  email,
  badges,
  stat,
}: {
  avatar: React.ReactNode
  name: string
  email: string
  badges: React.ReactNode
  stat?: { value: number; label: string }
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-xl border border-border bg-surface-card p-6 shadow-[var(--shadow-level-1)] sm:p-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: 'radial-gradient(ellipse 55% 130% at 100% 0%, color-mix(in srgb, var(--color-primary) 20%, transparent), transparent)' }}
      />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {avatar}
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-text-primary">{name}</h2>
            <p className="mt-0.5 text-sm text-text-muted">{email}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">{badges}</div>
          </div>
        </div>
        {stat && (
          <div className="flex items-center gap-3 rounded-lg border border-border bg-surface/60 px-5 py-4 backdrop-blur-sm">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Award size={20} />
            </span>
            <div>
              <p className="text-3xl font-bold leading-none tracking-tight text-text-primary">{stat.value}</p>
              <p className="mt-1 text-xs text-text-muted">{stat.label}</p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

function PasswordCard({ className }: { className?: string }) {
  const { toast } = useToast()
  const { user, noCompanySession } = useAuth()
  const email = user?.email ?? noCompanySession?.email ?? ''
  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [saving, setSaving] = useState(false)

  // the public demo accounts keep their password, or the one-click login would break for everyone
  if (isDemoEmail(email)) return null

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!currentPassword) {
      toast('Informe sua senha atual.', 'error')
      return
    }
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
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível atualizar a senha.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className={className}>
      <Card>
        <div className="flex items-center gap-2">
          <KeyRound size={18} className="text-primary" />
          <h2 className="text-base font-semibold text-text-primary">Segurança</h2>
        </div>
        <p className="mt-1 text-sm text-text-muted">Altere sua senha de acesso.</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <Input
            label="Senha atual"
            type={showPassword ? 'text' : 'password'}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            endAdornment={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="rounded-sm p-1.5 text-text-muted hover:text-text-primary"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
          />
          <div className="grid gap-4">
            <div className="flex flex-col gap-1.5">
              <Input
                label="Nova senha"
                type={showPassword ? 'text' : 'password'}
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                endAdornment={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="rounded-sm p-1.5 text-text-muted hover:text-text-primary"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                }
              />
              <PasswordRequirements password={password} />
            </div>
            <Input
              label="Confirmar nova senha"
              type={showPassword ? 'text' : 'password'}
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              endAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="rounded-sm p-1.5 text-text-muted hover:text-text-primary"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={saving || !currentPassword || !password || !confirmPassword}>
              <KeyRound size={16} />
              {saving ? 'Salvando...' : 'Atualizar senha'}
            </Button>
          </div>
        </form>
      </Card>
    </motion.div>
  )
}

export function ProfilePage() {
  const { user, setSessionUser, noCompanySession, updateNoCompanySession, isMaintenanceAccount } = useAuth()
  const { toast } = useToast()

  const [name, setName] = useState(user?.name ?? '')
  const [department, setDepartment] = useState(() => getUserDepartment(user) ?? '')
  const [savingProfile, setSavingProfile] = useState(false)
  const [departmentsList, setDepartmentsList] = useState<string[]>([])
  const [companyName, setCompanyName] = useState<string | null>(null)
  const [completedCount, setCompletedCount] = useState<number | null>(null)

  useEffect(() => {
    setName(user?.name ?? '')
    setDepartment(getUserDepartment(user) ?? '')
  }, [user])

  useEffect(() => {
    if (user?.role !== 'admin') return
    listDepartments().then(setDepartmentsList)
  }, [user])

  useEffect(() => {
    if (!user) return
    getCompany()
      .then((c) => setCompanyName(c.name))
      .catch(() => {})
  }, [user])

  useEffect(() => {
    if (!user) return
    listCompletions()
      .then((completions) => setCompletedCount(completions.filter((c) => c.userId === user.id).length))
      .catch(() => {})
  }, [user])

  async function handleSaveProfile() {
    if (!user) return
    setSavingProfile(true)
    try {
      const updated = await updateProfile(user.id, { name: name.trim(), email: user.email, role: user.role, department })
      setSessionUser({ ...user, name: updated.name, department: updated.department })
      toast('Perfil atualizado.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível atualizar o perfil.', 'error')
    } finally {
      setSavingProfile(false)
    }
  }

  if (!user && !noCompanySession) return null

  if (!user) {
    // a bare maintenance/support session — no profiles row exists, so there's nothing to edit,
    // just the account identity behind the login
    const displayName = noCompanySession?.name ?? ''
    return (
      <div className="mx-auto max-w-[1200px] p-6 lg:p-8">
        <motion.h1 initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-bold text-text-primary">
          Meu perfil
        </motion.h1>
        <p className="mt-1 text-sm text-text-muted">Seus dados pessoais de acesso.</p>

        <div className="mt-6 space-y-6">
          <ProfileHero
            avatar={
              displayName && isMaintenanceAccount && noCompanySession ? (
                <AvatarUploadField
                  name={displayName}
                  avatarUrl={noCompanySession.avatarUrl}
                  size={96}
                  onUpload={(file) => uploadNoCompanyAvatar(noCompanySession.id, file)}
                  onRemove={() => removeNoCompanyAvatar()}
                  onUpdated={(avatarUrl) => updateNoCompanySession({ avatarUrl })}
                />
              ) : (
                <Avatar name={displayName} size={96} className="text-3xl" />
              )
            }
            name={displayName || 'Suporte Praxis'}
            email={noCompanySession?.email ?? ''}
            badges={<Badge variant="primary">{isMaintenanceAccount ? 'Manutenção' : 'Suporte'}</Badge>}
          />
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <div className="flex items-center gap-2">
                <UserIcon size={18} className="text-primary" />
                <h2 className="text-base font-semibold text-text-primary">Dados pessoais</h2>
              </div>
              <div className="mt-4 space-y-4">
                <Input label="Nome" value={displayName} disabled />
                <Input label="E-mail" value={noCompanySession?.email ?? ''} disabled hint="O e-mail não pode ser alterado." />
              </div>
            </Card>
            <PasswordCard />
          </div>
        </div>
      </div>
    )
  }

  const accessItems = getNavItemsForRole(user.role)

  return (
    <div className="mx-auto max-w-[1200px] p-6 lg:p-8">
      <motion.h1 initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-bold text-text-primary">
        Meu perfil
      </motion.h1>
      <p className="mt-1 text-sm text-text-muted">Seus dados, sua foto e a segurança da sua conta.</p>

      <div className="mt-6 space-y-6">
        <ProfileHero
          avatar={
            <AvatarUploadField
              name={user.name}
              avatarUrl={user.avatarUrl}
              size={96}
              onUpload={(file) => uploadAvatar(user.id, file)}
              onRemove={() => removeAvatar(user.id)}
              onUpdated={(avatarUrl) => setSessionUser({ ...user, avatarUrl })}
            />
          }
          name={user.name}
          email={user.email}
          badges={
            <>
              <Badge variant="primary">{roleLabels[user.role]}</Badge>
              {department && <Badge variant="neutral">{department}</Badge>}
              {companyName && (
                <Badge variant="neutral">
                  <Building2 size={12} className="mr-1 inline" />
                  {companyName}
                </Badge>
              )}
            </>
          }
          stat={
            completedCount !== null
              ? {
                  value: completedCount,
                  label: completedCount === 1 ? 'procedimento concluído' : 'procedimentos concluídos',
                }
              : undefined
          }
        />

        <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <Card>
              <div className="flex items-center gap-2">
                <UserIcon size={18} className="text-primary" />
                <h2 className="text-base font-semibold text-text-primary">Dados pessoais</h2>
              </div>
              <div className="mt-5 space-y-5">
                <Input label="Nome completo" value={name} onChange={(e) => setName(e.target.value)} />
                <Input label="E-mail" value={user.email} disabled hint="O e-mail não pode ser alterado." />

                {user.role === 'admin' && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-text-primary">Departamento</label>
                    <Select
                      value={department}
                      onChange={setDepartment}
                      options={departmentsList.map((dept) => ({ value: dept, label: dept }))}
                      className="w-full"
                      triggerClassName="w-full"
                      aria-label="Meu departamento"
                    />
                  </div>
                )}

                <div className="flex justify-end">
                  <Button onClick={handleSaveProfile} disabled={savingProfile || !name.trim()}>
                    <Save size={16} />
                    {savingProfile ? 'Salvando...' : 'Salvar perfil'}
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>

          <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
              <Card>
                <div className="flex items-center gap-2">
                  <LayoutGrid size={18} className="text-primary" />
                  <h2 className="text-base font-semibold text-text-primary">O que você acessa</h2>
                </div>
                <p className="mt-1 text-sm text-text-muted">Os módulos liberados para o seu cargo de {roleLabels[user.role].toLowerCase()}.</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {accessItems.map((item) => (
                    <li
                      key={item.to}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-text-secondary"
                    >
                      <item.icon size={14} className="text-primary" />
                      {item.label}
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>
            <PasswordCard />
          </div>
        </div>
      </div>
    </div>
  )
}
