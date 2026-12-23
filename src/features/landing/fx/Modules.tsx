import { useRef, type ComponentType } from 'react'
import { useInView } from 'framer-motion'
import { Handoff, RoleSwitch, Steps, Timeline, Versions } from './scenes'
import { anchorOf, type MODULE_NAMES } from './sections'

const MODULES: { name: (typeof MODULE_NAMES)[number]; arg: string; result: string; text: string; Scene: ComponentType<{ active: boolean }> }[] = [
  {
    name: 'Biblioteca',
    arg: 'documento',
    result: 'a versão certa',
    text: 'Documentos em pastas, com autor e histórico de versões. A atual está sempre na frente.',
    Scene: Versions,
  },
  {
    name: 'Procedimentos',
    arg: 'tarefa',
    result: 'feita do jeito certo',
    text: 'Um passo a passo que qualquer pessoa consegue seguir, com responsável e tempo estimado.',
    Scene: Steps,
  },
  {
    name: 'Avisos',
    arg: 'fim do turno',
    result: 'recado entregue',
    text: 'O contexto passa para uma pessoa ou para o setor inteiro, e fica marcado o que já foi lido.',
    Scene: Handoff,
  },
  {
    name: 'Cargos',
    arg: 'pessoa',
    result: 'só o que precisa',
    text: 'Cada cargo tem os seus módulos. Ligou ou desligou, vale para todo mundo daquele cargo.',
    Scene: RoleSwitch,
  },
  {
    name: 'Atividade',
    arg: 'dia',
    result: 'mudança registrada',
    text: 'O que mudou, quem mudou e quando, sem precisar perguntar para ninguém.',
    Scene: Timeline,
  },
]

function Module({ name, arg, result, text, Scene }: (typeof MODULES)[number]) {
  const ref = useRef<HTMLElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -25% 0px' })
  const active = useInView(ref, { margin: '-30% 0px -30% 0px' })
  return (
    <article ref={ref} id={anchorOf(name)} data-arg={anchorOf(name)} className="fx-module" data-seen={seen}>
      <div className="fx-module-text">
        <h3>
          <span>
            {name}(<i>{arg}</i>)
          </span>
          <span className="fx-module-result">
            <span>=</span> {result}
          </span>
        </h3>
        <p className="fx-quiet">{text}</p>
      </div>
      <div className="fx-scene">
        <Scene active={active} />
      </div>
    </article>
  )
}

export function Modules() {
  return (
    <section id="modulos" data-tone="paper" data-arg="módulos" className="fx-modules fx-wrap" aria-labelledby="modulos-titulo">
      <h2 id="modulos-titulo">Cinco funções. Um lugar só.</h2>
      {MODULES.map((m) => (
        <Module key={m.name} {...m} />
      ))}
    </section>
  )
}
