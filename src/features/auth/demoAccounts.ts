import { BookOpen, Building2, ClipboardList, History, LayoutDashboard, LifeBuoy, Megaphone, Settings, ShieldCheck, Users, UsersRound, type LucideIcon } from 'lucide-react'
import { isSupabase } from '../../lib/dataSource'

// Public demo accounts of the fictional company "Alvorada Verde Incorporações"
// (supabase/seed/demo_alvorada_verde.sql). The passwords are public on purpose: these
// accounts only exist to show the system. In mock mode they map to the mock users.

/** The three public accounts (and only them) share this domain. They run on the real database, so the
 * screens hide what would lock everyone else out or destroy the demo (password, deleting the company or
 * the account); 062_protect_demo_accounts.sql enforces the same in the database. */
export function isDemoEmail(email: string | null | undefined): boolean {
  const e = (email ?? '').toLowerCase()
  // mock mode uses its own addresses (admin@praxis.com etc.), so match the accounts list too
  return e.endsWith('@alvoradaverde.demo') || DEMO_ACCOUNTS.some((c) => c.email.toLowerCase() === e)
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
    email: isSupabase ? 'proprietario@alvoradaverde.demo' : 'admin@praxis.com',
    password: isSupabase ? 'Alvorada01' : 'senha123',
    name: 'Helena Prado',
    initials: 'HP',
    role: 'Proprietária',
    variable: 'proprietária',
    area: 'Diretoria',
    modules: [M.painel, M.usuarios, M.cargos, M.biblioteca, M.procedimentos, M.avisos, M.atividade, M.configuracoes],
  },
  {
    id: 'gestor',
    email: isSupabase ? 'gestor@alvoradaverde.demo' : 'gestor@praxis.com',
    password: isSupabase ? 'Alvorada02' : 'senha123',
    name: 'Rafael Moura',
    initials: 'RM',
    role: 'Gestor',
    variable: 'gestor',
    area: isSupabase ? 'Comercial' : 'Operações',
    modules: [M.painel, M.usuarios, M.biblioteca, M.procedimentos, M.avisos, M.atividade, M.configuracoes],
  },
  {
    id: 'colaborador',
    email: isSupabase ? 'colaborador@alvoradaverde.demo' : 'colaborador@praxis.com',
    password: isSupabase ? 'Alvorada03' : 'senha123',
    name: 'Lívia Santos',
    initials: 'LS',
    role: 'Colaboradora',
    variable: 'colaboradora',
    area: isSupabase ? 'Atendimento ao Cliente' : 'Suporte',
    modules: [M.painel, M.biblioteca, M.procedimentos, M.avisos, M.configuracoes],
  },
]

/** what the support team reaches, shown on the /acesso panel */
export const SUPPORT_MODULES: ModuleChip[] = [
  { label: 'Empresas', icon: Building2 },
  { label: 'Time', icon: UsersRound },
  { label: 'Chamados', icon: LifeBuoy },
]
