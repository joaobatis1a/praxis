import { DEMO_ACCOUNTS } from './demoAccounts'
import type { AuthUser, Role } from './types'

const ROLE_NAMES: Record<Role, string> = {
  admin: 'Proprietário',
  gestor: 'Gestor',
  colaborador: 'Colaborador',
}

/** The demo people are called the same way everywhere ("Proprietária"); anyone else gets the role's generic name. */
export function roleNameOf(user: Pick<AuthUser, 'email' | 'role'>): string {
  return DEMO_ACCOUNTS.find((a) => a.email === user.email && a.id === user.role)?.role ?? ROLE_NAMES[user.role]
}
