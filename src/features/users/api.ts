import { randomCode } from '../../lib/randomCode'
import { supabase } from '../../lib/supabaseClient'
import type { TeamMember, UserStatus } from './types'
import type { Role } from '../auth/types'

interface ProfileRow {
  id: string
  name: string
  email: string
  role: Role
  department: string | null
  status: UserStatus
  avatar_url: string | null
}

function profileToTeamMember(profile: ProfileRow): TeamMember {
  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    role: profile.role,
    department: profile.department ?? '',
    status: profile.status,
    avatarUrl: profile.avatar_url,
  }
}

export async function listUsers(): Promise<TeamMember[]> {
  const { data, error } = await supabase.from('profiles').select('*').order('name')
  if (error || !data) throw new Error('Não foi possível carregar os colaboradores.')
  return (data as ProfileRow[]).map(profileToTeamMember)
}

export interface CreateUserInput {
  name: string
  email: string
  role: Role
  department: string
}

export interface GenerateInviteCodeInput {
  role: Role
  department: string
}

const INVITE_CODE_TTL_MS = 5 * 60 * 1000

/** An admin/gestor generates a code instead of creating the account directly — the
 * invitee signs up themselves via "Tenho um código". The code expires in 5 minutes (see
 * migration 060) — the caller re-invokes this to mint a fresh one when InviteCodeModal's
 * countdown hits zero, so a still-open invite panel always shows something redeemable. */
export async function generateInviteCode(input: GenerateInviteCodeInput): Promise<{ code: string; expiresAt: string }> {
  const code = randomCode()
  const expiresAt = new Date(Date.now() + INVITE_CODE_TTL_MS).toISOString()
  // company_id defaults to the caller's own company (public.current_company_id()) — see migration 005
  const { error } = await supabase.from('invite_codes').insert({
    code,
    role: input.role,
    department: input.department,
    expires_at: expiresAt,
  })
  if (error) throw new Error('Não foi possível gerar o código de convite.')
  return { code, expiresAt }
}

export async function setUserStatus(id: string, status: UserStatus) {
  const { data, error } = await supabase.from('profiles').update({ status }).eq('id', id).select().single()
  if (error || !data) throw new Error('Não foi possível atualizar o status.')
  return profileToTeamMember(data as ProfileRow)
}

export async function updateUser(id: string, input: CreateUserInput) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ name: input.name, role: input.role, department: input.department })
    .eq('id', id)
    .select()
    .single()
  if (error || !data) throw new Error('Não foi possível atualizar o colaborador.')
  return profileToTeamMember(data as ProfileRow)
}

/** Self-account deletion ("Excluir minha conta") — removes the real Auth login too. */
export async function deleteUser(id: string) {
  const { error } = await supabase.rpc('delete_user_and_auth', { target_user_id: id })
  if (error) throw new Error('Não foi possível remover o colaborador.')
}

/** An admin/gestor removing someone ELSE from the team — unlinks them but keeps their Auth
 * login intact, so they can join or create another company without recreating an account. */
export async function removeUser(id: string) {
  const { error } = await supabase.rpc('remove_user_from_company', { target_user_id: id })
  if (error) throw new Error('Não foi possível remover o colaborador.')
}
