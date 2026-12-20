export type Role = 'admin' | 'gestor' | 'colaborador'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
  /** the member's department (profiles.department) */
  companyId?: string
  department?: string
  /** cross-device theme preference (profiles.theme) */
  theme?: 'light' | 'dark' | null
  /** public URL of the profile photo in the avatars bucket */
  avatarUrl?: string | null
}
