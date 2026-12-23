import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Select, useToast } from '../../components/ui'
import { getUserDepartment } from '../../lib/userDepartment'
import { useAuth } from '../auth/AuthContext'
import { isDemoEmail } from '../auth/demoAccounts'
import { roleNameOf } from '../auth/roleName'
import type { AuthUser } from '../auth/types'
import { listDepartments } from '../departments/api'
import { Roll } from '../landing/fx/Roll'
import { listCompletions } from '../procedures/api'
import { getCompany, removeAvatar, removeNoCompanyAvatar, updateProfile, uploadAvatar, uploadNoCompanyAvatar } from './api'
import { PasswordModal } from './components/PasswordModal'
import { PhotoField } from './components/PhotoField'
import { ProfileCall } from './components/ProfileCall'
import { ScreensYouOpen } from './components/ScreensYouOpen'
import './profile.css'

const EMAIL_WORDS = ['E-mail', 'Copiar', 'Copiado']

/** Reads as one call: Praxis(person) = role, department. Everything that can change is changed in place. */
export function ProfilePage() {
  const { user, noCompanySession, updateNoCompanySession, isMaintenanceAccount } = useAuth()
  if (user) return <PersonProfile user={user} />
  if (!noCompanySession) return null

  // a bare maintenance/support session: no profiles row exists, so only the photo can change
  const name = noCompanySession.name || 'Suporte Praxis'
  return (
    <div className="pf">
      <h1 className="sr-only">Meu perfil</h1>
      <div className="pf-top">
        <ProfileCall name={name}>{isMaintenanceAccount ? 'manutenção' : 'suporte'}</ProfileCall>
        {isMaintenanceAccount && (
          <PhotoField
            name={name}
            avatarUrl={noCompanySession.avatarUrl}
            onUpload={(file) => uploadNoCompanyAvatar(noCompanySession.id, file)}
            onRemove={removeNoCompanyAvatar}
            onUpdated={(avatarUrl) => updateNoCompanySession({ avatarUrl })}
          />
        )}
      </div>
      <Facts email={noCompanySession.email} />
    </div>
  )
}

function PersonProfile({ user }: { user: AuthUser }) {
  const { setSessionUser } = useAuth()
  const { toast } = useToast()
  const department = getUserDepartment(user) ?? ''
  const [departments, setDepartments] = useState<string[]>([])
  const [companyName, setCompanyName] = useState('')
  const [completed, setCompleted] = useState<number | null>(null)
  const isOwner = user.role === 'admin'

  useEffect(() => {
    if (isOwner) listDepartments().then(setDepartments, () => {})
  }, [isOwner])

  useEffect(() => {
    getCompany().then((c) => setCompanyName(c.name), () => {})
    listCompletions().then((all) => setCompleted(all.filter((c) => c.userId === user.id).length), () => {})
  }, [user.id])

  async function save(change: { name?: string; department?: string }, done: string) {
    try {
      const updated = await updateProfile(user.id, { name: user.name, email: user.email, role: user.role, department, ...change })
      setSessionUser({ ...user, name: updated.name, department: updated.department })
      toast(done)
      return true
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível salvar.', 'error')
      return false
    }
  }

  return (
    <div className="pf">
      <h1 className="sr-only">Meu perfil</h1>
      <div className="pf-top">
        <ProfileCall name={user.name} onRename={(name) => save({ name }, 'Nome atualizado.')}>
          {roleNameOf(user).toLowerCase()}
          {department && ', '}
          {isOwner && departments.length > 0 ? (
            <Select
              value={department}
              onChange={(next) => next !== department && save({ department: next }, 'Departamento atualizado.')}
              options={departments.map((d) => ({ value: d, label: d }))}
              className="inline-block"
              triggerClassName="pf-department"
              aria-label="Meu departamento"
            />
          ) : (
            department
          )}
        </ProfileCall>
        <PhotoField
          name={user.name}
          avatarUrl={user.avatarUrl}
          onUpload={(file) => uploadAvatar(user.id, file)}
          onRemove={() => removeAvatar(user.id)}
          onUpdated={(avatarUrl) => setSessionUser({ ...user, avatarUrl })}
        />
      </div>

      <Facts email={user.email}>
        {companyName && (
          <li>
            {isOwner ? (
              <Link to="/configuracoes" className="pf-fact">
                <FactLabel words={['Empresa', 'Abrir configurações']} />
                <span>{companyName}</span>
              </Link>
            ) : (
              <div className="pf-fact">
                <span>Empresa</span>
                <span>{companyName}</span>
              </div>
            )}
          </li>
        )}
        {completed !== null && (
          <li>
            <div className="pf-fact">
              <span>Concluídos</span>
              <span>
                {completed} {completed === 1 ? 'procedimento' : 'procedimentos'}
              </span>
            </div>
          </li>
        )}
      </Facts>

      <ScreensYouOpen role={user.role} />
    </div>
  )
}

/** The label rolls into what a click does while its fact is pointed at. */
function FactLabel({ words, index }: { words: string[]; index?: number }) {
  const [pointed, setPointed] = useState(false)
  return (
    <span
      ref={(el) => {
        const fact = el?.closest('.pf-fact')
        if (!fact) return
        const on = () => setPointed(true)
        const off = () => setPointed(false)
        for (const e of ['mouseenter', 'focus']) fact.addEventListener(e, on)
        for (const e of ['mouseleave', 'blur']) fact.addEventListener(e, off)
        return () => {
          for (const e of ['mouseenter', 'focus']) fact.removeEventListener(e, on)
          for (const e of ['mouseleave', 'blur']) fact.removeEventListener(e, off)
        }
      }}
    >
      <Roll words={words} index={index ?? (pointed ? 1 : 0)} />
    </span>
  )
}

function Facts({ email, children }: { email: string; children?: ReactNode }) {
  const { toast } = useToast()
  const [copied, setCopied] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast('O navegador não deixou copiar.', 'error')
    }
  }

  return (
    <>
      <ul className="pf-facts">
        <li>
          <button type="button" className="pf-fact" onClick={copy} aria-label={`Copiar e-mail ${email}`}>
            <FactLabel words={EMAIL_WORDS} index={copied ? 2 : undefined} />
            <span>{email}</span>
          </button>
        </li>
        {children}
        {/* the public demo accounts keep their password, or the one-click login would break for everyone */}
        {!isDemoEmail(email) && (
          <li>
            <button type="button" className="pf-fact" onClick={() => setChangingPassword(true)}>
              <span>Senha</span>
              <span>Trocar senha</span>
            </button>
          </li>
        )}
      </ul>
      <PasswordModal email={email} open={changingPassword} onClose={() => setChangingPassword(false)} />
    </>
  )
}
