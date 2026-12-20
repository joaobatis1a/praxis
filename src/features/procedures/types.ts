export type ProcedureStatus = 'publicado' | 'rascunho'

export interface ProcedureStep {
  id: string
  text: string
}

export interface ExternalLink {
  label: string
  url: string
}

export interface Procedure {
  id: string
  title: string
  department: string
  responsible: string
  status: ProcedureStatus
  estimatedMinutes: number
  updatedAt: string
  author: string
  createdBy?: string
  steps: ProcedureStep[]
  completedStepIds: string[]
  videoUrl?: string
  videoName?: string
  /** optional links (Drive, YouTube, etc.) shown alongside — or instead of — an uploaded video */
  externalLinks?: ExternalLink[]
  videoWatched: boolean
  completed: boolean
  completedAt?: string
  completedBy?: string
}

export interface ProcedureCompletion {
  id: string
  procedureId: string
  procedureTitle: string
  userId: string | null
  userName: string
  completedAt: string
}
