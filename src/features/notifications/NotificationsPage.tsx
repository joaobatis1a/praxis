import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Page, PageCall, Row, Rows, RowsWaiting } from '../../components/page'
import { useToast } from '../../components/ui'
import { shortDateTime } from '../../lib/formatDate'
import { getUserDepartment } from '../../lib/userDepartment'
import type { AppNotification } from '../../mocks/notifications'
import { useAuth } from '../auth/AuthContext'
import { dismissAllNotifications, dismissNotification, listNotifications, markAllAsRead, markAsRead } from './api'

export function NotificationsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [notifications, setNotifications] = useState<(AppNotification & { read: boolean })[]>([])
  const [loading, setLoading] = useState(true)
  const [clearingAll, setClearingAll] = useState(false)

  const department = useMemo(() => getUserDepartment(user), [user])

  useEffect(() => {
    if (!user) return
    listNotifications({ id: user.id, role: user.role, department }).then((data) => {
      setNotifications(data)
      setLoading(false)
    })
  }, [user, department])

  const unreadCount = notifications.filter((n) => !n.read).length

  async function handleOpen(notification: AppNotification & { read: boolean }) {
    if (!user) return
    if (!notification.read) {
      await markAsRead(notification.id, user.id)
      setNotifications((prev) => prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n)))
    }
    if (notification.linkTo) navigate(notification.linkTo)
  }

  async function handleMarkAllRead() {
    if (!user) return
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id)
    if (unreadIds.length === 0) return
    await markAllAsRead(unreadIds, user.id)
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  async function handleDismiss(id: string) {
    if (!user) return
    const removed = notifications.find((n) => n.id === id)
    setNotifications((prev) => prev.filter((n) => n.id !== id))
    try {
      await dismissNotification(id, user.id)
    } catch (err) {
      if (removed) setNotifications((prev) => [...prev, removed].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
      toast(err instanceof Error ? err.message : 'Não foi possível apagar a notificação.', 'error')
    }
  }

  async function handleClearAll() {
    if (!user || notifications.length === 0) return
    const ids = notifications.map((n) => n.id)
    setClearingAll(true)
    const previous = notifications
    setNotifications([])
    try {
      await dismissAllNotifications(ids, user.id)
    } catch (err) {
      setNotifications(previous)
      toast(err instanceof Error ? err.message : 'Não foi possível limpar as notificações.', 'error')
    } finally {
      setClearingAll(false)
    }
  }

  return (
    <Page>
      <PageCall
        name="Notificações"
        arg={user?.name.split(' ')[0] ?? ''}
        actions={
          <>
            {unreadCount > 0 && (
              <button type="button" className="pg-do" onClick={handleMarkAllRead}>
                Marcar todas como lidas
              </button>
            )}
            {notifications.length > 0 && (
              <button type="button" className="pg-do" data-danger onClick={handleClearAll} disabled={clearingAll}>
                Limpar tudo
              </button>
            )}
          </>
        }
      >
        <span aria-live="polite">{loading ? 'carregando' : unreadCount > 0 ? `${unreadCount} ${unreadCount === 1 ? 'nova' : 'novas'}` : 'tudo em dia'}</span>
      </PageCall>

      {loading ? (
        <RowsWaiting rows={5} />
      ) : notifications.length === 0 ? (
        <p className="pg-none">Nada por aqui. Avisos, respostas e novos procedimentos chegam nesta tela.</p>
      ) : (
        <Rows label="Notificações">
          {notifications.map((n, i) => (
            <Row
              key={n.id}
              index={i}
              title={n.title}
              sub={n.description}
              quiet={n.read}
              onOpen={() => handleOpen(n)}
              facts={
                <>
                  {!n.read && <b>nova</b>}
                  <span>{shortDateTime(n.createdAt)}</span>
                </>
              }
              actions={[{ label: 'Apagar', about: `Apagar a notificação ${n.title}`, onClick: () => handleDismiss(n.id), danger: true }]}
              keepActions
            />
          ))}
        </Rows>
      )}
    </Page>
  )
}
