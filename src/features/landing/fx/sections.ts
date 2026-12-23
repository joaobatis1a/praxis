/** Module names in page order. In lower case, each one is the anchor and also the argument shown in the logo. */
export const MODULE_NAMES = ['Biblioteca', 'Procedimentos', 'Avisos', 'Cargos', 'Atividade'] as const

export const anchorOf = (name: string) => name.toLowerCase()

/** Everything that can appear inside Praxis( ) in the header. */
export const LOGO_ARGS = ['x', 'hoje', 'módulos', ...MODULE_NAMES.map(anchorOf), 'você']
