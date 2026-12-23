import { useEffect, useMemo, useState } from 'react'
import { Page, PageCall, Rows, RowsWaiting, Words } from '../../components/page'
import { Button, ConfirmDialog, useToast } from '../../components/ui'
import { getUserDepartment } from '../../lib/userDepartment'
import type { Notice } from '../../mocks/notices'
import { useAuth } from '../auth/AuthContext'
import { Roll } from '../landing/fx/Roll'
import { createNotice, deleteNotice, listNotices, markAsRead, replyToNotice } from './api'
import { NoticeRow } from './components/NoticeRow'
import { NoticeFormModal, type NoticeFormValues } from './components/NoticeFormModal'

type Tab = 'received' | 'sent'

const TABS = ['recebidos', 'enviados']

export function NoticesPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('received')
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<Notice | null>(null)

  const department = useMemo(() => getUserDepartment(user), [user])

  useEffect(() => {
    listNotices().then((data) => {
      setNotices(data)
      setLoading(false)
    })
  }, [])

  const received = useMemo(() => {
    return notices
      .filter((n) => (n.recipientType === 'user' && n.recipientId === user?.id) || (n.recipientType === 'department' && n.recipientId === department))
      .sort((a, b) => (a.read === b.read ? b.createdAt.localeCompare(a.createdAt) : a.read ? 1 : -1))
  }, [notices, user, department])

  const sent = useMemo(() => {
    return notices.filter((n) => n.authorId === user?.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [notices, user])

  const unreadCount = received.filter((n) => !n.read).length

  async function handleMarkRead(id: string) {
    const updated = await markAsRead(id)
    setNotices((prev) => prev.map((n) => (n.id === updated.id ? updated : n)))
  }

  async function handleReply(id: string, text: string) {
    if (!user) return
    try {
      const updated = await replyToNotice(id, text, user.name)
      setNotices((prev) => prev.map((n) => (n.id === updated.id ? updated : n)))
      toast('Resposta enviada.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível enviar a resposta.', 'error')
      throw err
    }
  }

  async function handleCreate(values: NoticeFormValues) {
    if (!user) return
    try {
      const created = await Promise.all(
        values.recipients.map((r) =>
          createNotice({
            procedureId: values.procedureId,
            procedureTitle: values.procedureTitle,
            description: values.description,
            authorId: user.id,
            authorName: user.name,
            recipientType: r.recipientType,
            recipientId: r.recipientId,
            recipientLabel: r.recipientLabel,
          }),
        ),
      )
      setNotices((prev) => [...created, ...prev])
      toast(
        created.length === 1
          ? `Aviso enviado para ${created[0].recipientLabel}.`
          : `Aviso enviado para ${created.length} destinatários.`,
      )
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível enviar o aviso.', 'error')
      throw err
    }
  }

  async function handleDelete() {
    if (!deleting) return
    await deleteNotice(deleting.id)
    setNotices((prev) => prev.filter((n) => n.id !== deleting.id))
    toast('Aviso excluído.', 'error')
  }

  const visible = tab === 'received' ? received : sent

  return (
    <Page>
      <PageCall
        name="Avisos"
        arg={
          <i>
            <Roll words={TABS} index={tab === 'received' ? 0 : 1} />
          </i>
        }
        actions={<Button onClick={() => setFormOpen(true)}>Novo aviso</Button>}
      >
        <span aria-live="polite">
          {loading
            ? 'carregando'
            : tab === 'received'
              ? unreadCount > 0
                ? `${unreadCount} ${unreadCount === 1 ? 'recado não lido' : 'recados não lidos'}`
                : 'tudo lido'
              : `${sent.length} ${sent.length === 1 ? 'recado enviado' : 'recados enviados'}`}
        </span>
      </PageCall>

      <Words
        label="Avisos"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'received', label: 'Recebidos', count: unreadCount },
          { value: 'sent', label: 'Enviados' },
        ]}
      />

      {loading ? (
        <RowsWaiting rows={4} />
      ) : visible.length === 0 ? (
        <p className="pg-none">
          {tab === 'received' ? 'Nenhum recado para você.' : 'Você ainda não deixou nenhum recado.'}{' '}
          <button type="button" onClick={() => setFormOpen(true)}>
            Escrever um aviso
          </button>
        </p>
      ) : (
        <Rows key={tab} label={tab === 'received' ? 'Avisos recebidos' : 'Avisos enviados'}>
          {visible.map((notice, i) => (
            <NoticeRow
              key={notice.id}
              index={i}
              notice={notice}
              variant={tab}
              onMarkRead={tab === 'received' ? () => handleMarkRead(notice.id) : undefined}
              onReply={tab === 'received' ? (text) => handleReply(notice.id, text) : undefined}
              onDelete={() => setDeleting(notice)}
            />
          ))}
        </Rows>
      )}

      {user && <NoticeFormModal open={formOpen} onClose={() => setFormOpen(false)} onSubmit={handleCreate} currentUserId={user.id} />}

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Excluir aviso"
        description="Tem certeza que deseja excluir este aviso? Essa ação não pode ser desfeita."
        confirmLabel="Excluir"
      />
    </Page>
  )
}
