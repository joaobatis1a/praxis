import { useEffect, useState } from 'react'
import { Count, Key, Keys, Page, PageCall, Words } from '../../components/page'
import { useToast } from '../../components/ui'
import type { Role } from '../auth/types'
import { Roll } from '../landing/fx/Roll'
import { countByRole, getModules, getPermissions, setPermission } from './api'

const roleInfo: Record<Role, { label: string; about: string }> = {
  admin: { label: 'Proprietário', about: 'Acesso total à plataforma. Este cargo não muda.' },
  gestor: { label: 'Gestor', about: 'Gerencia equipe e conteúdo.' },
  colaborador: { label: 'Colaborador', about: 'Consulta e realiza treinamentos.' },
}

const roleOrder: Role[] = ['admin', 'gestor', 'colaborador']
const roleWords = roleOrder.map((role) => roleInfo[role].label.toLowerCase())

const KEY_WORDS: [string, string] = ['bloqueado', 'liberado']

export function RolesPermissionsPage() {
  const { toast } = useToast()
  const [selectedRole, setSelectedRole] = useState<Role>('gestor')
  const [permissions, setPermissions] = useState<Record<Role, Record<string, boolean>> | null>(null)
  const [counts, setCounts] = useState<Record<Role, number> | null>(null)
  const modules = getModules()

  useEffect(() => {
    getPermissions().then(setPermissions)
    Promise.all(roleOrder.map((role) => countByRole(role))).then((values) =>
      setCounts(Object.fromEntries(roleOrder.map((role, i) => [role, values[i]])) as Record<Role, number>),
    )
  }, [])

  async function handleToggle(moduleKey: string, enabled: boolean) {
    const updated = await setPermission(selectedRole, moduleKey, enabled)
    setPermissions(updated)
    const mod = modules.find((m) => m.key === moduleKey)
    toast(
      `${mod?.label ?? 'Módulo'} ${enabled ? 'liberado' : 'bloqueado'} para ${roleInfo[selectedRole].label}.`,
      enabled ? 'success' : 'info',
    )
  }

  const open = modules.filter((m) => permissions?.[selectedRole]?.[m.key]).length

  return (
    <Page>
      <PageCall
        name="Cargos"
        arg={
          <i>
            <Roll words={roleWords} index={roleOrder.indexOf(selectedRole)} />
          </i>
        }
      >
        <span aria-live="polite">
          <Count value={open} /> de {modules.length} módulos liberados
        </span>
      </PageCall>

      <Words
        label="Cargo"
        value={selectedRole}
        onChange={setSelectedRole}
        options={roleOrder.map((role) => ({ value: role, label: roleInfo[role].label, count: counts?.[role] }))}
      />
      <p className="mt-2 text-lg text-text-muted">{roleInfo[selectedRole].about}</p>

      <Keys>
        {modules.map((mod) => (
          <Key
            key={mod.key}
            label={mod.label}
            about={mod.description}
            on={permissions?.[selectedRole]?.[mod.key] ?? false}
            words={KEY_WORDS}
            disabled={selectedRole === 'admin' || !permissions}
            onChange={(on) => handleToggle(mod.key, on)}
          />
        ))}
      </Keys>
    </Page>
  )
}
