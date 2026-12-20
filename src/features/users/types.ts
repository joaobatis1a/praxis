import type { Role } from '../auth/types'

export type UserStatus = 'ativo' | 'inativo'

export interface TeamMember {
  id: string
  name: string
  email: string
  role: Role
  department: string
  status: UserStatus
  /** public URL of the profile photo in the avatars bucket */
  avatarUrl?: string | null
}
