export interface ModulePermission {
  key: string
  label: string
  description: string
}

export const modules: ModulePermission[] = [
  { key: 'biblioteca', label: 'Biblioteca de Conhecimento', description: 'Consultar e editar documentos' },
  { key: 'procedimentos', label: 'Procedimentos Operacionais', description: 'Consultar e editar SOPs' },
  { key: 'avisos', label: 'Avisos', description: 'Enviar e consultar avisos de equipe' },
  { key: 'usuarios', label: 'Gestão de Usuários', description: 'Ver e gerenciar colaboradores' },
  { key: 'cargos', label: 'Cargos e Permissões', description: 'Ver e editar permissões do sistema' },
  { key: 'configuracoes', label: 'Configurações', description: 'Ajustes da empresa e da conta' },
]
