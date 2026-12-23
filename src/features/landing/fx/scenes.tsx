import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { teamMembers } from '../../../mocks/teamMembers'
import { useCycle } from './hooks'

type Scene = { active: boolean }
const n = (i: number) => ({ '--n': i }) as React.CSSProperties

const VERSIONS = [
  ['v10', 'Inclusão da política de home office'],
  ['v11', 'Revisão geral de texto'],
  ['v12', 'Atualização da seção de benefícios'],
]

/** A document's version history: older ones step back, the current one stays in front. */
export function Versions({ active }: Scene) {
  const reduced = useReducedMotion()
  const [step, setStep] = useState(2)
  useEffect(() => {
    if (reduced) return
    setStep(0)
    if (!active) return
    const ids = [900, 1900].map((ms, i) => setTimeout(() => setStep(i + 1), ms))
    return () => ids.forEach(clearTimeout)
  }, [active, reduced])
  return (
    <div className="fx-versions" aria-hidden>
      <div>
        {VERSIONS.map(([v], i) => (
          <b key={v} data-place={i > step ? 'next' : i === step ? 'now' : `past${step - i}`}>
            {v}
          </b>
        ))}
      </div>
      <p className="fx-quiet">
        <strong>Manual do Colaborador</strong>
        <span key={step}>{VERSIONS[step][1]}</span>
      </p>
    </div>
  )
}

const STEPS = [
  ['Receba', 'o cliente na portaria'],
  ['Confira', 'as chaves e os controles'],
  ['Teste', 'luz, água e gás'],
  ['Assine', 'o termo de entrega'],
]

/** One verb per step. Each fills up while it is being done and hands over to the next. */
export function Steps({ active }: Scene) {
  const reduced = useReducedMotion()
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (!active || reduced) return
    // the last step rests a little before the procedure starts over
    const id = setTimeout(() => setStep((s) => (s + 1) % (STEPS.length + 1)), step === STEPS.length ? 2600 : 1700)
    return () => clearTimeout(id)
  }, [active, reduced, step])
  const current = reduced ? STEPS.length : step
  return (
    <div className="fx-steps" data-running={active && !reduced}>
      <ol>
        {STEPS.map(([verb, rest], i) => (
          <li key={verb} data-state={i < current ? 'done' : i === current ? 'now' : 'next'}>
            <button type="button" onClick={() => setStep(i)} aria-label={`${verb} ${rest}`}>
              <b data-text={verb}>{verb}</b>
              <span className={i === current ? 'fx-quiet' : undefined}>{rest}</span>
            </button>
          </li>
        ))}
      </ol>
      <p data-on={current === STEPS.length} className={current === STEPS.length ? 'fx-quiet' : undefined}>Concluído. Fica registrado quem fez e quando.</p>
    </div>
  )
}

/** The message leaves one person and lands on the other. */
export function Handoff({ active }: Scene) {
  return (
    <div className="fx-handoff" data-active={active} aria-hidden>
      <p className="fx-from">
        <b>Rafael</b> <span className="fx-quiet">encerra o turno</span>
      </p>
      <svg viewBox="0 0 400 220" preserveAspectRatio="none">
        <path d="M40 4C40 130 360 90 360 216" />
      </svg>
      <p className="fx-message">Apto 1204: chamado aberto, falta a visita técnica.</p>
      <p className="fx-to">
        <b>Lívia</b> <span className="fx-quiet">começa sabendo</span>
      </p>
    </div>
  )
}

const TEAM = teamMembers.filter((m) => m.role === 'colaborador' && m.status === 'ativo').map((m) => m.name.split(' ')[0])

/** One switch, and everyone in that role gets or loses the module at once. */
export function RoleSwitch({ active }: Scene) {
  const [touched, setTouched] = useState(false)
  const [step, setStep] = useCycle(2, 2600, active, touched)
  const on = step === 0
  return (
    <div className="fx-key">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Avisos para o cargo de colaborador"
        onClick={() => {
          setTouched(true)
          setStep(on ? 1 : 0)
        }}
      >
        <i aria-hidden />
        Avisos
      </button>
      <ul data-on={on}>
        {TEAM.map((name, i) => (
          <li key={name} style={n(i)}>
            {name}
          </li>
        ))}
      </ul>
      <p className="fx-quiet">{on ? 'Ligado para colaborador: aparece para a equipe toda.' : 'Desligado para colaborador: some para a equipe toda.'}</p>
    </div>
  )
}

const POINTS = [
  [10, 72, '08:10', 'Documento publicado'],
  [30, 54, '09:42', 'Procedimento atualizado'],
  [51, 36, '11:30', 'Aviso enviado'],
  [72, 17, '14:05', 'Novo cargo'],
] as const

/** Every change made during the day becomes a point on the graph (same actions the activity log records). */
export function Timeline({ active }: Scene) {
  return (
    <div className="fx-timeline" data-active={active} aria-hidden>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={`M0 84L${POINTS.map(([x, y]) => `${x} ${y}`).join('L')}L100 4`} />
      </svg>
      {POINTS.map(([x, y, time, what], i) => (
        <div key={time} style={{ ...n(i), left: `${x}%`, top: `${y}%` }}>
          <i />
          <p className="fx-quiet">
            <b>{time}</b>
            {what}
          </p>
        </div>
      ))}
    </div>
  )
}
