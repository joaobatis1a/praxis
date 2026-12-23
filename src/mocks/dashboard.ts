/** procedures completed per month, oldest first; the last one is the current month */
export const monthlyCompletions = [6, 9, 11, 14, 17, 21]

export const recentActivity = [
  {
    id: 'act-1',
    type: 'document' as const,
    description: 'Helena Prado publicou "Política de Segurança da Informação"',
    hoursAgo: 2,
  },
  {
    id: 'act-3',
    type: 'user' as const,
    description: 'Lívia Santos foi adicionada à equipe de Suporte',
    hoursAgo: 26,
  },
  {
    id: 'act-4',
    type: 'procedure' as const,
    description: 'Procedimento "Abertura de chamado" foi atualizado para v3',
    hoursAgo: 26,
  },
]

export const recentProcedures = [
  { id: 'proc-1', title: 'Abertura de chamado', updated: 'há 3 dias' },
  { id: 'proc-2', title: 'Checklist de fechamento de caixa', updated: 'há 1 semana' },
]
