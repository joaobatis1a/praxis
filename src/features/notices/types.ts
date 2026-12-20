export type NoticeRecipientType = 'user' | 'department'

export interface Notice {
  id: string
  procedureId: string
  procedureTitle: string
  description: string
  authorId: string | null
  authorName: string
  recipientType: NoticeRecipientType
  recipientId: string
  recipientLabel: string
  createdAt: string
  read: boolean
  reply?: string | null
  repliedAt?: string | null
}
