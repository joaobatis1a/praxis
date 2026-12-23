import { BookOpen, ClipboardList, History, LayoutDashboard, Megaphone, Settings, ShieldCheck, Users, type LucideIcon } from 'lucide-react'
import type { Role } from '../auth/types'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  roles: Role[]
  /** people and company settings, listed apart from the daily work */
  manage?: boolean
}

const allItems: NavItem[] = [
  { to: '/dashboard', label: 'Início', icon: LayoutDashboard, roles: ['admin', 'gestor', 'colaborador'] },
  { to: '/usuarios', label: 'Usuários', icon: Users, roles: ['admin', 'gestor'], manage: true },
  { to: '/cargos', label: 'Cargos', icon: ShieldCheck, roles: ['admin'], manage: true },
  { to: '/biblioteca', label: 'Biblioteca', icon: BookOpen, roles: ['admin', 'gestor', 'colaborador'] },
  { to: '/procedimentos', label: 'Procedimentos', icon: ClipboardList, roles: ['admin', 'gestor', 'colaborador'] },
  { to: '/avisos', label: 'Avisos', icon: Megaphone, roles: ['admin', 'gestor', 'colaborador'] },
  { to: '/atividade', label: 'Atividade', icon: History, roles: ['admin', 'gestor'], manage: true },
  { to: '/configuracoes', label: 'Configurações', icon: Settings, roles: ['admin', 'gestor', 'colaborador'], manage: true },
]

export function getNavItemsForRole(role: Role): NavItem[] {
  return allItems.filter((item) => item.roles.includes(role))
}
