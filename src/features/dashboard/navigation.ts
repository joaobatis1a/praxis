import { BookOpen, ClipboardList, History, LayoutDashboard, Megaphone, Settings, ShieldCheck, Users, type LucideIcon } from 'lucide-react'
import type { Role } from '../auth/types'

interface NavItem {
  to: string
  label: string
  /** what the person finds there, as the profile lists it */
  about: string
  icon: LucideIcon
  roles: Role[]
  /** people and company settings, listed apart from the daily work */
  manage?: boolean
}

export const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Início', about: 'o resumo do dia', icon: LayoutDashboard, roles: ['admin', 'gestor', 'colaborador'] },
  { to: '/usuarios', label: 'Usuários', about: 'a equipe e seus departamentos', icon: Users, roles: ['admin', 'gestor'], manage: true },
  { to: '/cargos', label: 'Cargos', about: 'o que cada cargo pode abrir', icon: ShieldCheck, roles: ['admin'], manage: true },
  { to: '/biblioteca', label: 'Biblioteca', about: 'os documentos da empresa', icon: BookOpen, roles: ['admin', 'gestor', 'colaborador'] },
  { to: '/procedimentos', label: 'Procedimentos', about: 'o passo a passo de cada tarefa', icon: ClipboardList, roles: ['admin', 'gestor', 'colaborador'] },
  { to: '/avisos', label: 'Avisos', about: 'os recados de um turno para o outro', icon: Megaphone, roles: ['admin', 'gestor', 'colaborador'] },
  { to: '/atividade', label: 'Atividade', about: 'quem mudou o quê, e quando', icon: History, roles: ['admin', 'gestor'], manage: true },
  { to: '/configuracoes', label: 'Configurações', about: 'os ajustes da conta', icon: Settings, roles: ['admin', 'gestor', 'colaborador'], manage: true },
]

export function getNavItemsForRole(role: Role): NavItem[] {
  return navItems.filter((item) => item.roles.includes(role))
}
