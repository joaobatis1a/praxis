import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Count, Page, PageCall, Part, Row, Rows, RowsWaiting } from '../../components/page'
import { useAuth } from '../auth/AuthContext'
import type { Role } from '../auth/types'
import { getAdminDashboard } from './api'
import { MonthBars } from './components/MonthBars'
import './start.css'

type DashboardData = Awaited<ReturnType<typeof getAdminDashboard>>

const VISIBLE_COUNT = 8

const roleWords: [Role, string, string][] = [
  ['admin', 'proprietário', 'proprietários'],
  ['gestor', 'gestor', 'gestores'],
  ['colaborador', 'colaborador', 'colaboradores'],
]

export function AdminDashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardData | null>(null)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    getAdminDashboard().then(setData)
  }, [])

  const activity = data ? (showAll ? data.activity : data.activity.slice(0, VISIBLE_COUNT)) : []

  return (
    <Page>
      <PageCall name="Olá" arg={user?.name.split(' ')[0] ?? ''}>
        {data ? (
          <span>
            <Count value={data.stats.progressoMedio.value} />% de progresso médio
          </span>
        ) : (
          <span>carregando</span>
        )}
      </PageCall>

      {!data ? (
        <RowsWaiting rows={6} />
      ) : (
        <>
          <ul className="pg-calls" data-stack>
            <Call n={0} to="/usuarios" name="Usuários" arg="equipe" value={data.stats.colaboradores.value} one="pessoa" many="pessoas" />
            <Call n={1} to="/procedimentos" name="Procedimentos" arg="concluídos" value={data.stats.procedimentosConcluidos.value} />
            <Call n={2} to="/procedimentos" state={{ status: 'rascunho' }} name="Procedimentos" arg="rascunho" value={data.draftProcedures} />
            <Call n={3} to="/biblioteca" name="Biblioteca" arg="publicados" value={data.stats.documentosPublicados.value} one="documento" many="documentos" />
          </ul>

          <MonthBars data={data.progressHistory} />

          <Part
            title={
              <>
                Equipe(<i>cargos</i>)
              </>
            }
          >
            <div className="pg-words mt-3!" data-size="big">
              {roleWords.map(([role, one, many]) => (
                <Link key={role} to="/usuarios" state={{ role }} className="pg-word">
                  {data.roleBreakdown[role]} {data.roleBreakdown[role] === 1 ? one : many}
                </Link>
              ))}
            </div>
          </Part>

          <Part
            title={
              <Link to="/avisos">
                Avisos(<i>recentes</i>)
              </Link>
            }
          >
            {data.recentNotices.length === 0 ? (
              <p>Nenhum aviso ainda.</p>
            ) : (
              <Rows label="Avisos recentes">
                {data.recentNotices.map((n, i) => (
                  <Row key={n.id} index={i} title={n.description} sub={`${n.authorName} para ${n.recipientLabel}`} facts={<span>{n.time}</span>} />
                ))}
              </Rows>
            )}
          </Part>

          <Part
            title={
              <Link to="/atividade">
                Atividade(<i>últimas</i>)
              </Link>
            }
          >
            <Rows label="Últimas atividades">
              {activity.map((a, i) => (
                <Row key={a.id} index={i} title={<Sentence text={a.description} />} facts={<span>{a.time}</span>} />
              ))}
            </Rows>
            {data.activity.length > VISIBLE_COUNT && (
              <button type="button" className="pg-do mt-4" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
                {showAll ? 'Mostrar menos' : `Ver todas (${data.activity.length})`}
              </button>
            )}
          </Part>
        </>
      )}
    </Page>
  )
}

interface CallProps {
  n: number
  to: string
  state?: object
  name: string
  arg: string
  value: number
  one?: string
  many?: string
}

function Call({ n, to, state, name, arg, value, one = '', many = '' }: CallProps) {
  return (
    <li style={{ '--n': n } as CSSProperties}>
      <Link to={to} state={state}>
        <span>
          {name}(<i>{arg}</i>)
        </span>
        <span>
          ={' '}
          <b>
            <Count value={value} />
          </b>{' '}
          {value === 1 ? one : many}
        </span>
      </Link>
    </li>
  )
}

/** What the sentence is about comes in quotes; here it is the weight that sets it apart. */
function Sentence({ text }: { text: string }) {
  return text.split('"').map((piece, i) =>
    i % 2 ? (
      piece
    ) : (
      <span key={i} className="font-normal text-text-muted">
        {piece}
      </span>
    ),
  )
}
