import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Counted, Page, PageCall, Row, Rows, RowsWaiting, SearchArg } from '../../components/page'
import { Button, ConfirmDialog, Select, useToast } from '../../components/ui'
import { isSupabase } from '../../lib/dataSource'
import type { ProcedureCompletion } from '../../mocks/procedureCompletions'
import type { Procedure } from '../../mocks/procedures'
import type { TeamMember } from '../../mocks/teamMembers'
import { useAuth } from '../auth/AuthContext'
import { roleNameOf } from '../auth/roleName'
import type { Role } from '../auth/types'
import { listDepartments } from '../departments/api'
import { listCompletions, listProcedures } from '../procedures/api'
import { createUser, generateInviteCode, listUsers, removeUser, setUserStatus, updateUser, type CreateUserInput } from './api'
import { InviteCodeModal } from './components/InviteCodeModal'
import { PersonSheet } from './components/PersonSheet'
import { UserFormModal } from './components/UserFormModal'

const permissionLabels: Record<Role, string> = {
  admin: 'acesso total',
  gestor: 'gestão de equipe',
  colaborador: 'acesso padrão',
}

export function UsersPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  /** the start page can send here with a role on */
  const asked = useLocation().state as { role?: Role } | null
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('todos')
  const [roleFilter, setRoleFilter] = useState<string>(asked?.role ?? 'todos')
  const [statusFilter, setStatusFilter] = useState('todos')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null)
  const [deletingMember, setDeletingMember] = useState<TeamMember | null>(null)
  const [openMember, setOpenMember] = useState<TeamMember | null>(null)
  const [procedures, setProcedures] = useState<Procedure[]>([])
  const [completions, setCompletions] = useState<ProcedureCompletion[]>([])
  const [generatedInvite, setGeneratedInvite] = useState<{ code: string; expiresAt: string; role: Role; department: string } | null>(
    null,
  )
  const [departments, setDepartments] = useState<string[]>([])

  useEffect(() => {
    Promise.all([listUsers(), listProcedures(), listCompletions(), listDepartments()]).then(([users, procs, comps, depts]) => {
      setMembers(users)
      setProcedures(procs)
      setCompletions(comps)
      setDepartments(depts)
      setLoading(false)
    })
  }, [])

  const filtered = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) || m.email.toLowerCase().includes(search.toLowerCase())
    const matchesDept = departmentFilter === 'todos' || m.department === departmentFilter
    const matchesRole = roleFilter === 'todos' || m.role === roleFilter
    const matchesStatus = statusFilter === 'todos' || m.status === statusFilter
    return matchesSearch && matchesDept && matchesRole && matchesStatus
  })

  async function handleCreate(input: CreateUserInput) {
    try {
      if (isSupabase) {
        const { code, expiresAt } = await generateInviteCode({ role: input.role, department: input.department })
        setGeneratedInvite({ code, expiresAt, role: input.role, department: input.department })
        return
      }
      const newUser = await createUser(input)
      setMembers((prev) => [newUser, ...prev])
      toast(`${newUser.name} foi adicionado à equipe.`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível criar o usuário.', 'error')
      throw err
    }
  }

  // InviteCodeModal's countdown calls this once the shown code expires — same role/department,
  // just a fresh code and expiry, so an invite panel left open keeps showing something valid.
  async function handleRefreshInvite() {
    if (!generatedInvite) return
    try {
      const { code, expiresAt } = await generateInviteCode({ role: generatedInvite.role, department: generatedInvite.department })
      setGeneratedInvite({ ...generatedInvite, code, expiresAt })
    } catch {
      // best-effort — worst case the modal is left showing a dead code until closed and reopened
    }
  }

  function replace(updated: TeamMember) {
    setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
    setOpenMember((prev) => (prev?.id === updated.id ? updated : prev))
  }

  async function handleUpdate(input: CreateUserInput) {
    if (!editingMember) return
    try {
      const updated = await updateUser(editingMember.id, input)
      replace(updated)
      toast(`${updated.name} foi atualizado.`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível atualizar o usuário.', 'error')
      throw err
    }
  }

  async function toggleStatus(member: TeamMember) {
    const nextStatus = member.status === 'ativo' ? 'inativo' : 'ativo'
    const updated = await setUserStatus(member.id, nextStatus)
    replace(updated)
    toast(nextStatus === 'ativo' ? `${updated.name} foi ativado.` : `${updated.name} foi desativado.`)
  }

  async function handleDelete() {
    if (!deletingMember) return
    await removeUser(deletingMember.id)
    setMembers((prev) => prev.filter((m) => m.id !== deletingMember.id))
    setOpenMember(null)
    toast(`${deletingMember.name} foi removido da equipe.`, 'error')
  }

  const departmentOptions = [
    { value: 'todos', label: 'todos os departamentos' },
    ...departments.map((dept) => ({ value: dept, label: dept })),
  ]
  const roleOptions = [
    { value: 'todos', label: 'todos os cargos' },
    { value: 'admin', label: 'proprietários' },
    { value: 'gestor', label: 'gestores' },
    { value: 'colaborador', label: 'colaboradores' },
  ]
  const statusOptions = [
    { value: 'todos', label: 'ativos e inativos' },
    { value: 'ativo', label: 'só ativos' },
    { value: 'inativo', label: 'só inativos' },
  ]

  const narrowed = !!search || departmentFilter !== 'todos' || roleFilter !== 'todos' || statusFilter !== 'todos'

  function edit(member: TeamMember | null) {
    setEditingMember(member)
    setModalOpen(true)
  }

  return (
    <Page>
      <PageCall
        name="Usuários"
        arg={<SearchArg value={search} onChange={setSearch} label="Buscar por nome ou e-mail" />}
        actions={<Button onClick={() => edit(null)}>Criar usuário</Button>}
      >
        {loading ? <span>carregando</span> : <Counted value={filtered.length} one="pessoa," many="pessoas," />}
        <Select value={roleFilter} onChange={setRoleFilter} options={roleOptions} triggerClassName="pg-select" chosen={roleFilter !== 'todos'} aria-label="Filtrar por cargo" />
        <span className="-ml-[0.3em]">,</span>
        <Select
          value={departmentFilter}
          onChange={setDepartmentFilter}
          options={departmentOptions}
          triggerClassName="pg-select"
          chosen={departmentFilter !== 'todos'}
          aria-label="Filtrar por departamento"
        />
        <span className="-ml-[0.3em]">,</span>
        <Select value={statusFilter} onChange={setStatusFilter} options={statusOptions} triggerClassName="pg-select" chosen={statusFilter !== 'todos'} aria-label="Filtrar por status" />
      </PageCall>

      {loading ? (
        <RowsWaiting rows={8} />
      ) : filtered.length === 0 ? (
        <p className="pg-none">
          Ninguém assim na equipe.{' '}
          {narrowed && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setDepartmentFilter('todos')
                setRoleFilter('todos')
                setStatusFilter('todos')
              }}
            >
              Mostrar todos
            </button>
          )}
        </p>
      ) : (
        <Rows label="Equipe" cols="4.2rem 8.2rem 10rem 8.6rem">
          {filtered.map((member, i) => {
            const isSelf = member.id === user?.id
            const active = member.status === 'ativo'
            return (
              <Row
                key={member.id}
                index={i}
                face={member}
                title={member.name}
                sub={isSelf ? `${member.email}, você` : member.email}
                quiet={!active}
                onOpen={() => setOpenMember(member)}
                facts={
                  <>
                    <strong>{!active && 'inativo'}</strong>
                    <span>{roleNameOf(member).toLowerCase()}</span>
                    <span>{member.department}</span>
                    <span>{permissionLabels[member.role]}</span>
                  </>
                }
                actions={
                  isSelf
                    ? undefined
                    : [
                        { label: 'Editar', about: `Editar ${member.name}`, onClick: () => edit(member) },
                        { label: active ? 'Desativar' : 'Ativar', about: `${active ? 'Desativar' : 'Ativar'} ${member.name}`, onClick: () => toggleStatus(member) },
                        { label: 'Excluir', about: `Excluir ${member.name}`, onClick: () => setDeletingMember(member), danger: true },
                      ]
                }
              />
            )
          })}
        </Rows>
      )}

      <PersonSheet
        member={openMember}
        isSelf={openMember?.id === user?.id}
        procedures={procedures}
        completions={completions}
        onClose={() => setOpenMember(null)}
        onEdit={edit}
        onToggleStatus={toggleStatus}
        onDelete={setDeletingMember}
      />

      <UserFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={editingMember ? handleUpdate : handleCreate}
        initialData={
          editingMember
            ? {
                name: editingMember.name,
                email: editingMember.email,
                role: editingMember.role,
                department: editingMember.department,
              }
            : undefined
        }
      />

      <ConfirmDialog
        open={!!deletingMember}
        onClose={() => setDeletingMember(null)}
        onConfirm={handleDelete}
        title="Remover usuário"
        description={`Tem certeza que deseja remover ${deletingMember?.name} da equipe? O login continua válido, a pessoa só perde acesso a esta empresa.`}
        confirmLabel="Remover"
        variant="destructive"
      />

      <InviteCodeModal
        code={generatedInvite?.code ?? null}
        expiresAt={generatedInvite?.expiresAt}
        onExpire={handleRefreshInvite}
        onClose={() => setGeneratedInvite(null)}
      />
    </Page>
  )
}
