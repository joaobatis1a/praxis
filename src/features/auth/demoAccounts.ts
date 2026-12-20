import { BookOpen, Building2, ClipboardList, History, LayoutDashboard, LifeBuoy, Megaphone, Settings, ShieldCheck, Users, UsersRound, type LucideIcon } from 'lucide-react'

// Public demo accounts of the fictional company "Alvorada Verde Incorporações"
// (supabase/seed/demo_alvorada_verde.sql). The passwords are public on purpose: these
// accounts only exist to show the system.

/** The three public accounts (and only them) share this domain. They run on the real database, so the
 * screens hide what would lock everyone else out or destroy the demo (password, deleting the company or
 * the account); 062_protect_demo_accounts.sql enforces the same in the database. */
export function isDemoEmail(email: string | null | undefined): boolean {
  return (email ?? '').toLowerCase().endsWith('@alvoradaverde.demo')
}

export const DEMO_COMPANY = 'Alvorada Verde Incorporações'

export interface ModuleChip {
  label: string
  icon: LucideIcon
}

export interface DemoAccount {
  id: 'admin' | 'gestor' | 'colaborador'
  email: string
  password: string
  name: string
  initials: string
  role: string
  /** the role as it reads inside the function on the brand panel: Praxis(x) */
  variable: string
  area: string
  modules: ModuleChip[]
}

const M = {
  painel: { label: 'Painel', icon: LayoutDashboard },
  usuarios: { label: 'Usuários', icon: Users },
  cargos: { label: 'Cargos', icon: ShieldCheck },
  biblioteca: { label: 'Biblioteca', icon: BookOpen },
  procedimentos: { label: 'Procedimentos', icon: ClipboardList },
  avisos: { label: 'Avisos', icon: Megaphone },
  atividade: { label: 'Atividade', icon: History },
  configuracoes: { label: 'Configurações', icon: Settings },
} satisfies Record<string, ModuleChip>

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'admin',
    email: 'proprietario@alvoradaverde.demo',
    password: 'Alvorada01',
    name: 'Helena Prado',
    initials: 'HP',
    role: 'Proprietária',
    variable: 'proprietária',
    area: 'Diretoria',
    modules: [M.painel, M.usuarios, M.cargos, M.biblioteca, M.procedimentos, M.avisos, M.atividade, M.configuracoes],
  },
  {
    id: 'gestor',
    email: 'gestor@alvoradaverde.demo',
    password: 'Alvorada02',
    name: 'Rafael Moura',
    initials: 'RM',
    role: 'Gestor',
    variable: 'gestor',
    area: 'Comercial',
    modules: [M.painel, M.usuarios, M.biblioteca, M.procedimentos, M.avisos, M.atividade],
  },
  {
    id: 'colaborador',
    email: 'colaborador@alvoradaverde.demo',
    password: 'Alvorada03',
    name: 'Lívia Santos',
    initials: 'LS',
    role: 'Colaboradora',
    variable: 'colaboradora',
    area: 'Atendimento ao Cliente',
    modules: [M.painel, M.biblioteca, M.procedimentos, M.avisos],
  },
]

/** what the support team reaches, shown on the /acesso panel */
export const SUPPORT_MODULES: ModuleChip[] = [
  { label: 'Empresas', icon: Building2 },
  { label: 'Time', icon: UsersRound },
  { label: 'Chamados', icon: LifeBuoy },
]
