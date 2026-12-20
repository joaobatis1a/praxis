import type { AuthUser } from '../features/auth/types'

export function getUserDepartment(user: AuthUser | null | undefined): string | undefined {
  return user?.department
}
