import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { BookOpen, ClipboardList, LayoutDashboard, Megaphone, type LucideIcon } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { Aurora } from '../../../components/ui'
import { diary } from '../screens'
import { Reveal } from './Reveal'
import { SplitText } from './SplitText'

interface Entry {
  time: string
  title: string
  module: string
  icon: LucideIcon
  text: string
  shot: string
  caption: string
  // placement of this entry's print in the collage (percent of the collage box)
  left: number
  top: number
  rotate: number
  delay: string
}

// One working day of a new hire, told through the four places in the app she used
// (Alvorada Verde, the demo company). Each moment is tied to a real screen of that day.
const entries: Entry[] = [
  {
    time: '08:00',
    title: 'Entrou já no setor certo',
    module: 'Painel',
    icon: LayoutDashboard,
    text: 'Usei o código de convite e caí no Atendimento ao Cliente, com os procedimentos do meu setor na tela.',
    shot: diary.dashboard,
    caption: '08:00 · Olá, Lívia',
    left: 0,
    top: 2,
    rotate: -4,
    delay: '0s',
  },
  {
    time: '09:10',
    title: 'Primeira vistoria, sem ninguém do lado',
    module: 'Procedimentos',
    icon: ClipboardList,
    text: 'Vistoria de entrega de chaves: cinco etapas, do agendamento à assinatura do termo.',
    shot: diary.vistoria,
    caption: '09:10 · Vistoria de entrega de chaves',
    left: 27,
    top: 18,
    rotate: 3,
    delay: '-2s',
  },
  {
    time: '11:30',
    title: 'O manual que o cliente pediu',
    module: 'Biblioteca',
    icon: BookOpen,
    text: 'Manual do proprietário do Residencial Mirante, na versão atual, no lugar de sempre.',
    shot: diary.biblioteca,
    caption: '11:30 · Manual do proprietário',
    left: 5,
    top: 46,
    rotate: 2,
    delay: '-4s',
  },
  {
    time: '14:05',
    title: 'Um caso passado por escrito',
    module: 'Avisos',
    icon: Megaphone,
    text: 'O Rafael avisou da infiltração no apto 1204: chamado aberto, falta a visita técnica.',
    shot: diary.avisos,
    caption: '14:05 · Aviso do Rafael, apto 1204',
    left: 24,
    top: 64,
    rotate: -3,
    delay: '-1s',
  },
]

// A new hire's first day, as a diary. Hovering (or tapping) a moment lifts the screen she
// was looking at and dims the others; the collage keeps a slow idle drift so it never sits dead.
export function DiarySection() {
  const [active, setActive] = useState<number | null>(null)
  const collage = useRef<HTMLDivElement>(null)
  const seen = useInView(collage, { once: true, margin: '-80px' })

  return (
    <section id="como-comecar" className="relative z-[25] overflow-hidden bg-[#06080d] py-24 sm:py-32">
      <Aurora vivid className="opacity-55" />
      <div className="mx-auto grid max-w-[1440px] items-start gap-14 px-6 sm:px-10 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:gap-16">
        <div className="flex flex-col gap-8">
          <div>
            <Reveal>
              <p className="font-mono text-[13px] tracking-[0.04em] text-[#6d94fa]">Segunda-feira, 15 de dezembro</p>
            </Reveal>
            <h2 className="mt-4 font-display text-[clamp(2.8rem,6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.045em] text-white">
              <span className="block">
                <SplitText text="O primeiro dia" whenInView stagger={0.03} />
              </span>
              <span className="block text-white/35">
                <SplitText text="da Lívia." whenInView delay={0.2} stagger={0.03} />
              </span>
            </h2>
          </div>

          <ol className="-mx-3 flex flex-col gap-0.5" onMouseLeave={() => setActive(null)}>
            {entries.map((entry, i) => (
              <li key={entry.time}>
                <Reveal delay={0.05 * i} y={16}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    onClick={() => setActive((a) => (a === i ? null : i))}
                    aria-pressed={active === i}
                    className={cn(
                      'grid w-full grid-cols-[3.5rem_minmax(0,1fr)] gap-3.5 rounded-xl px-3 py-3 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f7df9]',
                      active === i ? 'bg-[#4f7df9]/[0.09]' : 'hover:bg-white/[0.035]',
                    )}
                  >
                    <span className="pt-[3px] font-mono text-sm text-[#6d94fa]">{entry.time}</span>
                    <span className="block">
                      <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                        <span className="font-display text-[17px] font-semibold tracking-[-0.01em] text-white">{entry.title}</span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] py-[3px] pl-2 pr-2.5 text-xs font-medium text-white/70">
                          <entry.icon size={12} className="text-[#6d94fa]" aria-hidden />
                          {entry.module}
                        </span>
                      </span>
                      <span className="mt-1.5 block text-[15px] leading-relaxed text-white/60">{entry.text}</span>
                    </span>
                  </button>
                </Reveal>
              </li>
            ))}
          </ol>

          <Reveal delay={0.1}>
            <div className="flex items-center justify-between gap-6 rounded-2xl border border-[#4f7df9]/30 bg-[#4f7df9]/10 px-5 py-[18px]">
              <div>
                <p className="font-mono text-[13px] text-[#8fb0ff]">17:50 · fim do turno</p>
                <p className="mt-1.5 font-display text-[19px] font-semibold leading-snug tracking-[-0.015em] text-white">
                  Perguntas que precisei fazer hoje.
                </p>
              </div>
              <p aria-label="zero" className="font-display text-[72px] font-bold leading-[0.8] tracking-[-0.06em] text-[#6d94fa]">
                0
              </p>
            </div>
          </Reveal>
        </div>

        {/* the day's screens, one per moment; decorative, the list on the left says the same in words */}
        <div ref={collage} aria-hidden className="relative mx-auto aspect-[7/8] w-full max-w-[640px] lg:max-w-none">
          {entries.map((entry, i) => {
            const on = active === i
            const dim = active !== null && !on
            return (
              <div
                key={entry.time}
                className="animate-float-sm absolute w-[67%]"
                style={{ left: `${entry.left}%`, top: `${entry.top}%`, zIndex: on ? 10 : i + 1, animationDelay: entry.delay }}
              >
                <motion.figure
                  initial={{ opacity: 0, y: 40, rotate: entry.rotate }}
                  animate={seen ? { opacity: dim ? 0.45 : 1, y: 0, rotate: entry.rotate, scale: on ? 1.04 : 1 } : undefined}
                  transition={{ type: 'spring', stiffness: 220, damping: 26, delay: active === null ? 0.1 * i : 0 }}
                  className={cn(
                    'm-0 rounded-[10px] border bg-[#121826] p-[3%] transition-[border-color,box-shadow] duration-300',
                    on
                      ? 'border-[#4f7df9] shadow-[0_50px_100px_-30px_rgba(37,99,235,0.7)]'
                      : 'border-white/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]',
                  )}
                >
                  <figcaption className={cn('px-1 pb-2.5 pt-0.5 font-mono text-xs transition-colors duration-300 max-sm:hidden', on ? 'text-[#8fb0ff]' : 'text-white/60')}>
                    {entry.caption}
                  </figcaption>
                  <img src={entry.shot} alt="" loading="lazy" className="block aspect-[1400/619] w-full rounded-[4px] object-cover" />
                </motion.figure>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
