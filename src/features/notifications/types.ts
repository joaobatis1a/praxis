import type { Role } from '../auth/types'

export type NotificationType =
  | 'aviso'
  | 'aviso-respondido'
  | 'documento'
  | 'procedimento-publicado'
  | 'procedimento-concluido'
  | 'novo-usuario'
  | 'permissao-alterada'

export interface AppNotification {
  id: string
  type: NotificationType
  title: string
  description: string
  createdAt: string
  /** ids of users who have read/dismissed this notification */
  readBy: string[]
  /** exact recipient — takes precedence over department/role targeting */
  targetUserId?: string
  /** scopes to members of this department */
  targetDepartment?: string
  /** scopes to these roles; combined with targetDepartment as OR (e.g. "dept members OR admin") */
  targetRoles?: Role[]
  linkTo?: string
}
