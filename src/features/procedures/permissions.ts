import type { Procedure } from './types'
import type { AuthUser } from '../auth/types'

/** Mirrors the RLS rule in 059_procedures_edit_delete_author_or_admin.sql: the procedure's own
 * author, or an admin/gestor, can edit/delete/manage its attachments. */
export function canManageProcedure(procedure: Procedure, user: AuthUser | null): boolean {
  if (!user) return false
  if (user.role === 'admin' || user.role === 'gestor') return true
  return procedure.createdBy == null || procedure.createdBy === user.id
}
