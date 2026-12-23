import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Count, EditableArg, Key, Keys, Page, PageCall, Part, RowsWaiting, WordField } from '../../components/page'
import { Button, ConfirmDialog, Input, Modal, useToast } from '../../components/ui'
import type { TeamMember } from '../../mocks/teamMembers'
import type { NotificationType } from '../../mocks/notifications'
import type { Role } from '../auth/types'
import { useAuth } from '../auth/AuthContext'
import { isDemoEmail } from '../auth/demoAccounts'
import { addDepartment, deleteDepartment, listDepartments } from '../departments/api'
import { deleteUser, listUsers } from '../users/api'
import { deleteCompany, getCompany, getNotificationPreferences, leaveCompany, setNotificationPreference, updateCompany } from './api'
import { LogoField } from './components/LogoField'

const KEY_WORDS: [string, string] = ['desligada', 'ligada']

const notificationTypeInfo: Record<NotificationType, { label: string; description: string; roles?: Role[] }> = {
  aviso: { label: 'Avisos', description: 'Quando você recebe um aviso de alguém ou do seu setor.' },
  'aviso-respondido': { label: 'Respostas de avisos', description: 'Quando alguém responde a um aviso que você enviou.' },
  documento: { label: 'Documentos favoritos', description: 'Quando um documento que você favoritou é atualizado.' },
  'procedimento-publicado': { label: 'Novos procedimentos', description: 'Quando um procedimento é publicado no seu setor.' },
  'procedimento-concluido': {
    label: 'Procedimentos concluídos',
    description: 'Quando alguém conclui um procedimento.',
    roles: ['admin', 'gestor'],
  },
  'novo-usuario': {
    label: 'Novos colaboradores',
    description: 'Quando alguém entra para a equipe.',
    roles: ['admin', 'gestor'],
  },
  'permissao-alterada': {
    label: 'Permissões alteradas',
    description: 'Quando as permissões de um cargo mudam.',
    roles: ['admin'],
  },
}

export function SettingsPage() {
  const { user, logout } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [disabledTypes, setDisabledTypes] = useState<NotificationType[]>([])
  const [loadingPrefs, setLoadingPrefs] = useState(true)

  const [companyName, setCompanyName] = useState('')
  const [companyLogoUrl, setCompanyLogoUrl] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const [allMembers, setAllMembers] = useState<TeamMember[]>([])
  const [deleting, setDeleting] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const [confirmingDeleteCompany, setConfirmingDeleteCompany] = useState(false)
  const [deleteCompanyConfirmText, setDeleteCompanyConfirmText] = useState('')
  const [deletingCompany, setDeletingCompany] = useState(false)

  const [confirmingLeaveCompany, setConfirmingLeaveCompany] = useState(false)
  const [leavingCompany, setLeavingCompany] = useState(false)

  const [departmentsList, setDepartmentsList] = useState<string[]>([])
  const [loadingDepartments, setLoadingDepartments] = useState(true)
  const [chosenDepartment, setChosenDepartment] = useState<string | null>(null)
  const [addingDepartment, setAddingDepartment] = useState(false)
  const [removingDepartment, setRemovingDepartment] = useState(false)

  useEffect(() => {
    if (!user) return
    getNotificationPreferences(user.id).then((types) => {
      setDisabledTypes(types)
      setLoadingPrefs(false)
    })
  }, [user])

  useEffect(() => {
    if (user?.role !== 'admin') return
    getCompany().then((c) => {
      setCompanyName(c.name)
      setCompanyLogoUrl(c.logoUrl ?? null)
    })
  }, [user])

  useEffect(() => {
    listUsers().then(setAllMembers)
  }, [])

  useEffect(() => {
    if (user?.role !== 'admin') return
    listDepartments().then((data) => {
      setDepartmentsList(data)
      setLoadingDepartments(false)
    })
  }, [user])

  const visibleTypes = (Object.keys(notificationTypeInfo) as NotificationType[]).filter((type) => {
    const roles = notificationTypeInfo[type].roles
    return !roles || (user && roles.includes(user.role))
  })

  async function handleToggleType(type: NotificationType, enabled: boolean) {
    if (!user) return
    const updated = await setNotificationPreference(user.id, type, enabled)
    setDisabledTypes(updated)
    toast(
      enabled ? `Notificações de "${notificationTypeInfo[type].label}" ativadas.` : `Notificações de "${notificationTypeInfo[type].label}" desativadas.`,
      enabled ? 'success' : 'info',
    )
  }

  async function handleSaveCompany(name: string) {
    try {
      await updateCompany({ name })
      setCompanyName(name)
      setSaved(true)
      toast('Nome da empresa atualizado.')
      return true
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível salvar o nome.', 'error')
      return false
    }
  }

  async function handleAddDepartment(name: string) {
    setAddingDepartment(false)
    try {
      setDepartmentsList(await addDepartment(name))
      toast(`${name} entrou nos departamentos.`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível adicionar o departamento.', 'error')
    }
  }

  async function handleRemoveDepartment(name: string) {
    setRemovingDepartment(true)
    try {
      setDepartmentsList(await deleteDepartment(name))
      setChosenDepartment(null)
      toast(`${name} saiu dos departamentos.`, 'error')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível remover o departamento.', 'error')
    } finally {
      setRemovingDepartment(false)
    }
  }

  async function handleDeleteAccount() {
    if (!user) return
    setDeleting(true)
    await deleteUser(user.id)
    setDeleting(false)
    toast('Sua conta foi excluída.', 'error')
    logout()
    navigate('/login')
  }

  async function handleDeleteCompany() {
    if (!user?.companyId) return
    setDeletingCompany(true)
    try {
      await deleteCompany(user.companyId)
      toast('Empresa excluída.', 'error')
      logout()
      navigate('/login')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível excluir a empresa.', 'error')
    } finally {
      setDeletingCompany(false)
      setConfirmingDeleteCompany(false)
      setDeleteCompanyConfirmText('')
    }
  }

  async function handleLeaveCompany() {
    setLeavingCompany(true)
    try {
      await leaveCompany()
      toast('Você saiu da empresa.')
      logout()
      navigate('/login')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível sair da empresa.', 'error')
    } finally {
      setLeavingCompany(false)
      setConfirmingLeaveCompany(false)
    }
  }

  if (!user) return null

  const adminCount = allMembers.filter((m) => m.role === 'admin').length
  const isOnlyAdmin = user.role === 'admin' && adminCount <= 1

  const isOwner = user.role === 'admin'
  const on = visibleTypes.filter((type) => !disabledTypes.includes(type)).length

  return (
    <Page>
      <PageCall
        name="Configurações"
        arg={isOwner && companyName ? <EditableArg value={companyName} onSave={handleSaveCompany} label="Nome da empresa" /> : isOwner ? 'empresa' : user.name.split(' ')[0]}
        saved={saved}
        onSavedEnd={() => setSaved(false)}
      >
        {loadingPrefs ? (
          <span>carregando</span>
        ) : (
          <span aria-live="polite">
            <Count value={on} /> de {visibleTypes.length} notificações ligadas
          </span>
        )}
      </PageCall>
      {isOwner && user.companyId && <LogoField companyId={user.companyId} logoUrl={companyLogoUrl} onUpdated={setCompanyLogoUrl} />}

      {loadingPrefs ? (
        <RowsWaiting rows={5} />
      ) : (
        <Keys size="small">
          {visibleTypes.map((type) => (
            <Key
              key={type}
              label={notificationTypeInfo[type].label}
              about={notificationTypeInfo[type].description}
              on={!disabledTypes.includes(type)}
              words={KEY_WORDS}
              onChange={(enabled) => handleToggleType(type, enabled)}
            />
          ))}
        </Keys>
      )}

      {isOwner && (
        <Part
          title={
            <>
              Departamentos(<i>{chosenDepartment ?? 'setores'}</i>) <em>= {loadingDepartments ? 'carregando' : departmentsList.length}</em>
            </>
          }
        >
          <p>Os setores usados em colaboradores, procedimentos e avisos.</p>
          <div role="group" aria-label="Departamentos" className="pg-words mt-3!">
            {departmentsList.map((name) => (
              <button
                key={name}
                type="button"
                className="pg-word"
                aria-pressed={name === chosenDepartment}
                onClick={() => setChosenDepartment(name === chosenDepartment ? null : name)}
              >
                {name}
              </button>
            ))}
            {addingDepartment ? (
              <WordField placeholder="nome do setor" label="Nome do novo departamento" onSubmit={handleAddDepartment} onCancel={() => setAddingDepartment(false)} />
            ) : (
              <span className="pg-word-acts">
                <button type="button" className="pg-do" onClick={() => setAddingDepartment(true)}>
                  Novo departamento
                </button>
                {chosenDepartment && (
                  <button type="button" className="pg-do" data-danger disabled={removingDepartment} onClick={() => handleRemoveDepartment(chosenDepartment)}>
                    Remover {chosenDepartment}
                  </button>
                )}
              </span>
            )}
          </div>
        </Part>
      )}

      <ul className="pg-calls mt-16!" data-stack>
        <li style={{ '--n': 0 } as CSSProperties}>
          <Link to="/suporte">
            <span>
              Suporte(<i>Praxis</i>)
            </span>
            <span>= mensagens e WhatsApp</span>
          </Link>
        </li>
      </ul>

      {!isDemoEmail(user.email) && (
        <Part title="Sair ou excluir">
          {isOnlyAdmin && (
            <p>
              Só você administra esta empresa. Para sair ou excluir sua conta, antes{' '}
              <Link to="/usuarios" className="font-semibold text-primary underline underline-offset-4">
                promova outra pessoa
              </Link>
              .
            </p>
          )}
          <ul className="sheet-links">
            {!isOnlyAdmin && (
              <li>
                <span>Sair da empresa</span>
                <small className="hidden sm:block">seu login continua ativo</small>
                <button type="button" className="pg-do" onClick={() => setConfirmingLeaveCompany(true)} aria-label="Sair da empresa">
                  Sair
                </button>
              </li>
            )}
            {isOwner && (
              <li>
                <span>Excluir a empresa</span>
                <small className="hidden sm:block">apaga tudo, inclusive as contas da equipe</small>
                <button type="button" className="pg-do" data-danger onClick={() => setConfirmingDeleteCompany(true)} aria-label="Excluir a empresa">
                  Excluir
                </button>
              </li>
            )}
            {!isOnlyAdmin && (
              <li>
                <span>Excluir minha conta</span>
                <small className="hidden sm:block">não tem volta</small>
                <button type="button" className="pg-do" data-danger onClick={() => setConfirmingDelete(true)} aria-label="Excluir minha conta">
                  Excluir
                </button>
              </li>
            )}
          </ul>
        </Part>
      )}

      <ConfirmDialog
        open={confirmingDelete}
        onClose={() => setConfirmingDelete(false)}
        onConfirm={handleDeleteAccount}
        title="Excluir sua conta"
        description="Tem certeza que deseja excluir sua conta? Essa ação não pode ser desfeita e você será desconectado."
        confirmLabel={deleting ? 'Excluindo...' : 'Excluir conta'}
        variant="destructive"
      />

      <ConfirmDialog
        open={confirmingLeaveCompany}
        onClose={() => setConfirmingLeaveCompany(false)}
        onConfirm={handleLeaveCompany}
        title="Sair da empresa"
        description="Você deixa de fazer parte desta empresa, mas seu login continua ativo. Você será desconectado."
        confirmLabel={leavingCompany ? 'Saindo...' : 'Sair da empresa'}
      />

      <Modal
        open={confirmingDeleteCompany}
        onClose={() => {
          setConfirmingDeleteCompany(false)
          setDeleteCompanyConfirmText('')
        }}
        title="Excluir empresa"
        description="Essa ação é permanente: apaga a empresa, todos os documentos, procedimentos e avisos, e a conta de login de todos os colaboradores, inclusive a sua."
        className="max-w-sm"
      >
        <div className="flex flex-col gap-3">
          <Input label={`Digite ${companyName} para confirmar`} value={deleteCompanyConfirmText} onChange={(e) => setDeleteCompanyConfirmText(e.target.value)} />
          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setConfirmingDeleteCompany(false)
                setDeleteCompanyConfirmText('')
              }}
              disabled={deletingCompany}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteCompany}
              disabled={deletingCompany || deleteCompanyConfirmText.trim() !== companyName.trim()}
            >
              {deletingCompany ? 'Excluindo...' : 'Excluir empresa'}
            </Button>
          </div>
        </div>
      </Modal>
    </Page>
  )
}
