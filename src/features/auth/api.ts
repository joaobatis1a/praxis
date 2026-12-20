import { supabase } from '../../lib/supabaseClient'
import type { AuthUser, Role } from './types'

/** Thrown by fetchOwnProfile when the profile exists but its company was deactivated — distinct
 * from "no profile at all" so callers can surface this message instead of routing to the
 * join-a-company screen (the session is already signed out by the time this is thrown). */
export class CompanyInactiveError extends Error {}

/** Thrown by fetchOwnProfile when the profile exists but was set to 'inativo' by an admin —
 * handled the same way as CompanyInactiveError by every caller (surfaced as a message, session
 * already signed out), just with a different message. */
export class UserInactiveError extends Error {}

interface ProfileRow {
  id: string
  company_id: string
  name: string
  email: string
  role: Role
  department: string | null
  status: 'ativo' | 'inativo'
  theme: 'light' | 'dark' | null
  avatar_url: string | null
}

function profileToAuthUser(profile: ProfileRow): AuthUser {
  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    role: profile.role,
    companyId: profile.company_id,
    department: profile.department ?? undefined,
    theme: profile.theme,
    avatarUrl: profile.avatar_url,
  }
}

async function isCompanyActive(companyId: string): Promise<boolean> {
  const { data, error } = await supabase.from('companies').select('status').eq('id', companyId).single()
  if (error || !data) return false
  return (data as { status: string }).status !== 'inativo'
}

export async function fetchOwnProfile(userId: string): Promise<AuthUser> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
  if (error || !data) throw new Error('Não foi possível carregar seu perfil.')
  const profile = data as ProfileRow
  if (profile.status === 'inativo') {
    await supabase.auth.signOut()
    throw new UserInactiveError('Você está inativo nesta empresa.')
  }
  if (!(await isCompanyActive(profile.company_id))) {
    await supabase.auth.signOut()
    throw new CompanyInactiveError('Sua empresa foi desativada. Entre em contato com o suporte.')
  }
  return profileToAuthUser(profile)
}

export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/redefinir-senha`,
  })
  if (error) throw new Error('Não foi possível enviar o link de recuperação.')
}

/** An authenticated Supabase Auth user with no company profile yet (e.g. after "Sair da empresa"):
 * a maintenance account lands in the maintenance panel, everyone else on the join-a-company screen. */
export interface NoCompanySession {
  id: string
  email: string
  name: string
  /** there's no profiles row for a bare no-company session, so this lives in the Supabase Auth
   * user's own metadata instead (see uploadNoCompanyAvatar in settings/api.ts) */
  avatarUrl?: string | null
}

export function toNoCompanySession(user: { id: string; email?: string; user_metadata?: Record<string, unknown> }): NoCompanySession {
  return {
    id: user.id,
    email: user.email ?? '',
    name: (user.user_metadata?.full_name as string) || (user.user_metadata?.name as string) || user.email || 'Usuário',
    avatarUrl: (user.user_metadata?.avatar_url as string) || null,
  }
}

/** Redeems an invite code and attaches its company/role to an existing Supabase Auth user who
 * has no profile yet — the join-a-company screen shown after "Sair da empresa". */
export async function joinCompanyWithCode(code: string, user: NoCompanySession): Promise<AuthUser> {
  const { data: redeemed, error: redeemError } = await supabase.rpc('redeem_invite_code', { invite_code: code.trim() }).single()
  if (redeemError || !redeemed) throw new Error('Código inválido. Peça um novo código para o seu gestor.')

  const redeemedRow = redeemed as { company_id: string; role: Role; department: string | null; company_status: string }
  if (redeemedRow.company_status === 'inativo') throw new Error('Este convite pertence a uma empresa desativada.')

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: user.id,
      company_id: redeemedRow.company_id,
      name: user.name,
      email: user.email,
      role: redeemedRow.role,
      department: redeemedRow.department,
    })
    .select()
    .single()
  if (profileError || !profile) throw new Error('Não foi possível criar seu perfil.')
  return profileToAuthUser(profile as ProfileRow)
}

/** Returns `null` when the login succeeded but there's no company profile — AuthContext then
 * routes to the Central de Suporte (owner) or the join-a-company screen (everyone else). A
 * CompanyInactiveError still propagates as a thrown error, since that's a distinct, actionable
 * message rather than a "pick a company" situation. */
export async function loginRequest(email: string, password: string): Promise<AuthUser | null> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error || !data.user) throw new Error('E-mail ou senha inválidos.')
  try {
    return await fetchOwnProfile(data.user.id)
  } catch (err) {
    if (err instanceof CompanyInactiveError || err instanceof UserInactiveError) throw err
    return null
  }
}

export interface SignupWithCodeInput {
  name: string
  email: string
  password: string
  code: string
}

export interface SignupMaintenanceInput {
  email: string
  password: string
  code: string
}

/** Creates a bare Supabase Auth account (no company, no profile row) and redeems a maintenance
 * invite code for it in one step — for someone who doesn't have any account yet. Someone who
 * already has an account (logged in, or mid-signup with an existing identity) redeems directly
 * via redeemMaintenanceInviteCode in features/maintenance/api.ts instead, no new account needed. */
export async function signupMaintenanceRequest(input: SignupMaintenanceInput): Promise<void> {
  const { error: signUpError } = await supabase.auth.signUp({ email: input.email, password: input.password })
  if (signUpError) throw new Error(signUpError.message || 'Não foi possível criar sua conta.')

  const { data, error } = await supabase.rpc('redeem_maintenance_invite_code', { invite_code: input.code.trim() })
  if (error) throw new Error('Não foi possível resgatar o código.')
  if (!data) throw new Error('Código inválido ou já usado.')
}

export async function signupWithCodeRequest(input: SignupWithCodeInput): Promise<AuthUser> {
  const { data: redeemed, error: redeemError } = await supabase
    .rpc('redeem_invite_code', { invite_code: input.code.trim() })
    .single()
  if (redeemError || !redeemed) throw new Error('Código inválido. Peça um novo código para o seu gestor.')

  const redeemedRow = redeemed as { company_id: string; role: Role; department: string | null; company_status: string }
  if (redeemedRow.company_status === 'inativo') {
    throw new Error('Este convite pertence a uma empresa desativada.')
  }

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
  })
  if (signUpError || !signUpData.user) throw new Error(signUpError?.message ?? 'Não foi possível criar sua conta.')
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: signUpData.user.id,
      company_id: redeemedRow.company_id,
      name: input.name,
      email: input.email,
      role: redeemedRow.role,
      department: redeemedRow.department,
    })
    .select()
    .single()
  if (profileError || !profile) throw new Error('Não foi possível criar seu perfil.')

  return profileToAuthUser(profile as ProfileRow)

}
