import { BookOpen, Building2, ClipboardList, History, LayoutDashboard, LifeBuoy, Megaphone, Settings, ShieldCheck, Users, UsersRound, type LucideIcon } from 'lucide-react'
import { isSupabase } from '../../lib/dataSource'

// Public demo accounts of the fictional company "Alvorada Verde Incorporações"
// (supabase/seed/demo_alvorada_verde.sql). The password is public on purpose: these
// accounts only exist to show the system. In mock mode they map to the mock users.
export const DEMO_PASSWORD = isSupabase ? (import.meta.env.VITE_DEMO_PASSWORD ?? '') : 'senha123'

export const DEMO_COMPANY = 'Alvorada Verde Incorporações'

export interface ModuleChip {
  label: string
  icon: LucideIcon
}

export interface DemoAccount {
  id: 'admin' | 'gestor' | 'colaborador'
  email: string
  name: string
  initials: string
  role: string
  /** the role as it reads inside the function on the brand panel: Praxis(x) */
  variable: string
  area: string
  does: string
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
    name: 'Helena Prado',
    initials: 'HP',
    role: 'Proprietária',
    variable: 'proprietária',
    area: 'Diretoria',
    does: 'Monta a empresa: equipe, cargos e permissões.',
    modules: [M.painel, M.usuarios, M.cargos, M.biblioteca, M.procedimentos, M.avisos, M.atividade, M.configuracoes],
  },
  {
    id: 'gestor',
    email: isSupabase ? 'gestor@alvoradaverde.demo' : 'gestor@praxis.com',
    name: 'Rafael Moura',
    initials: 'RM',
    role: 'Gestor',
    variable: 'gestor',
    area: 'Comercial',
    does: 'Escreve os procedimentos e acompanha o time.',
    modules: [M.painel, M.usuarios, M.biblioteca, M.procedimentos, M.avisos, M.atividade],
  },
  {
    id: 'colaborador',
    email: isSupabase ? 'colaborador@alvoradaverde.demo' : 'colaborador@praxis.com',
    name: 'Lívia Santos',
    initials: 'LS',
    role: 'Colaboradora',
    variable: 'colaboradora',
    area: 'Atendimento ao Cliente',
    does: 'Segue os procedimentos e passa o turno por avisos.',
    modules: [M.painel, M.biblioteca, M.procedimentos, M.avisos],
  },
]

/** what the support team reaches, shown on the /acesso panel */
export const SUPPORT_MODULES: ModuleChip[] = [
  { label: 'Empresas', icon: Building2 },
  { label: 'Time', icon: UsersRound },
  { label: 'Chamados', icon: LifeBuoy },
]
