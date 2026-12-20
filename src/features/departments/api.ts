import { supabase } from '../../lib/supabaseClient'
import { listProcedures } from '../procedures/api'
import { listUsers } from '../users/api'

export async function listDepartments(): Promise<string[]> {
  const { data, error } = await supabase.from('departments').select('name').order('name')
  if (error || !data) throw new Error('Não foi possível carregar os departamentos.')
  return (data as { name: string }[]).map((d) => d.name)
}

export async function addDepartment(name: string): Promise<string[]> {
  const trimmed = name.trim()
  if (!trimmed) throw new Error('Informe um nome para o departamento.')

  const { error } = await supabase.from('departments').insert({ name: trimmed })
  if (error) throw new Error(error.code === '23505' ? 'Esse departamento já existe.' : 'Não foi possível criar o departamento.')
  return listDepartments()
}

export async function deleteDepartment(name: string): Promise<string[]> {
  const [users, procedures] = await Promise.all([listUsers(), listProcedures()])
  const usersInUse = users.filter((u) => u.department === name).length
  if (usersInUse > 0) {
    throw new Error(`${usersInUse} colaborador(es) usam esse departamento. Mude o departamento deles antes de excluir.`)
  }
  const proceduresInUse = procedures.filter((p) => p.department === name).length
  if (proceduresInUse > 0) {
    throw new Error(`${proceduresInUse} procedimento(s) usam esse departamento. Mude o departamento deles antes de excluir.`)
  }

  const { error } = await supabase.from('departments').delete().eq('name', name)
  if (error) throw new Error('Não foi possível excluir o departamento.')
  return listDepartments()
}
