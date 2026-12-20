export type DocType = 'pdf' | 'doc' | 'sheet' | 'video' | 'image'

export interface FolderNode {
  id: string
  name: string
  children?: FolderNode[]
}

export interface DocVersion {
  version: string
  date: string
  author: string
  note: string
}

export interface ExternalLink {
  label: string
  url: string
}

export interface LibraryDocument {
  id: string
  title: string
  type: DocType
  author: string
  updatedAt: string
  /** absent = document is unfiled (not inside any folder), shown only in "Todos os documentos" */
  folderId?: string
  favorite: boolean
  history: DocVersion[]
  /** only set for type 'video'/'image'/'pdf' when a real file was uploaded */
  fileUrl?: string
  fileName?: string
  /** optional links (Drive, YouTube, etc.) shown alongside — or instead of — an uploaded file */
  externalLinks?: ExternalLink[]
}
