import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Count, Page, PageCall, Part, Row, Rows, RowsWaiting } from '../../components/page'
import { useAuth } from '../auth/AuthContext'
import { formatRelativeTime, getColaboradorDashboard } from './api'

type DashboardData = Awaited<ReturnType<typeof getColaboradorDashboard>>

export function ColaboradorDashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    if (user) getColaboradorDashboard(user.id).then(setData)
  }, [user])

  return (
    <Page>
      <PageCall name="Olá" arg={user?.name.split(' ')[0] ?? ''}>
        {data ? (
          <span>
            <Count value={data.overallProgress} />% da sua evolução geral
          </span>
        ) : (
          <span>carregando</span>
        )}
      </PageCall>
      <div aria-hidden className="pg-progress" style={{ '--p': (data?.overallProgress ?? 0) / 100 } as CSSProperties} />

      {!data ? (
        <RowsWaiting rows={5} />
      ) : (
        <>
          <Part
            title={
              <Link to="/procedimentos">
                Procedimentos(<i>recentes</i>)
              </Link>
            }
          >
            <Rows label="Procedimentos recentes">
              {data.procedures.map((p, i) => (
                <Row key={p.id} index={i} title={p.title} onOpen={() => navigate('/procedimentos', { state: { open: p.id } })} facts={<span>{p.updated}</span>} />
              ))}
            </Rows>
          </Part>

          <Part
            title={
              <Link to="/biblioteca">
                Biblioteca(<i>favoritos</i>)
              </Link>
            }
          >
            {data.favorites.length === 0 ? (
              <p>Nenhum documento favorito ainda.</p>
            ) : (
              <div className="pg-words mt-3!" data-size="big">
                {data.favorites.map((d) => (
                  <Link key={d.id} to="/biblioteca" state={{ open: d.id }} className="pg-word">
                    {d.title}
                  </Link>
                ))}
              </div>
            )}
          </Part>

          <Part
            title={
              <>
                Procedimentos(<i>concluídos</i>)
              </>
            }
          >
            {data.completions.length === 0 ? (
              <p>Você ainda não concluiu nenhum procedimento.</p>
            ) : (
              <Rows label="Procedimentos concluídos">
                {data.completions.map((c, i) => (
                  <Row key={c.id} index={i} title={c.procedureTitle} facts={<span>{formatRelativeTime(c.completedAt)}</span>} />
                ))}
              </Rows>
            )}
          </Part>
        </>
      )}
    </Page>
  )
}
