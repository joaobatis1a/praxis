import { teamMembers } from '../mocks/teamMembers'
import type { AuthUser } from '../features/auth/types'
import { isSupabase } from './dataSource'

/** Mock mode only has `department` on AuthUser after the person changes it — until then it comes from the teamMembers mock. */
export function getUserDepartment(user: AuthUser | null | undefined): string | undefined {
  if (!user) return undefined
  if (isSupabase || user.department) return user.department
  return teamMembers.find((m) => m.id === user.id)?.department
}
