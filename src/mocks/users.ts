import type { AuthUser } from '../features/auth/types'

export const mockUsers: Array<AuthUser & { password: string }> = [
  {
    id: 'usr-1',
    name: 'Helena Prado',
    email: 'admin@praxis.com',
    password: 'senha123',
    role: 'admin',
  },
  {
    id: 'usr-2',
    name: 'Rafael Moura',
    email: 'gestor@praxis.com',
    password: 'senha123',
    role: 'gestor',
  },
  {
    id: 'usr-3',
    name: 'Lívia Santos',
    email: 'colaborador@praxis.com',
    password: 'senha123',
    role: 'colaborador',
  },
]
