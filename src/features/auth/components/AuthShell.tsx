import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '../../../components/ui'
import type { ModuleChip } from '../demoAccounts'

export interface FunctionFocus {
  /** the value of x in Praxis(x); null shows the bare variable */
  variable: string | null
  modules: ModuleChip[]
}

// Entry screens (/login and /acesso): choice or form on the left, the function on the right.
// The panel spells the logo's idea out loud — Praxis is a function: give it a person (x)
// and it returns what that person needs to work — and rewrites itself for whoever is in focus.
export function AuthShell({ focus, idleCaption, children }: { focus: FunctionFocus; idleCaption: string; children: ReactNode }) {
  return (
    <div className="dark relative grid h-dvh overflow-hidden bg-[#070b14] font-display text-white lg:grid-cols-2">
      {/* one continuous background for the whole screen (like Ponte's): two slow brand-blue glows */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden blur-[80px]">
        <span
          className="animate-aurora-a absolute -right-[8%] -top-[20%] h-[65vh] w-[45vw] rounded-full opacity-70"
          style={{ background: 'radial-gradient(circle, #2563eb 0%, transparent 70%)' }}
        />
        <span
          className="animate-aurora-b absolute -bottom-[25%] -left-[8%] h-[60vh] w-[42vw] rounded-full opacity-50"
          style={{ background: 'radial-gradient(circle, #4f7df9 0%, transparent 70%)' }}
        />
        <span
          className="animate-aurora-c absolute bottom-[5%] right-[15%] h-[45vh] w-[30vw] rounded-full"
          style={{ background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)' }}
        />
      </div>

      <main className="relative z-10 flex flex-col overflow-y-auto px-6 py-7 sm:px-12 lg:px-16 lg:py-10">
        {/* the way back sits in the same column as the heading and the cards */}
        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col">
          <div className="flex h-[34px] items-center justify-between">
            <Link to="/" className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-white/50 transition-colors hover:text-white">
              <ArrowLeft size={16} />
              Voltar ao site
            </Link>
            {/* phones have no right column, so the logo moves up here */}
            <Link to="/" aria-label="Praxis, página inicial" className="lg:hidden">
              <Logo size={30} textClassName="text-lg text-white" />
            </Link>
          </div>
          <div className="flex flex-1 flex-col justify-center py-10">
            <FormulaLine focus={focus} className="mb-8 text-2xl lg:hidden" />
            {children}
          </div>
        </div>
      </main>

      <aside className="relative z-10 hidden lg:flex lg:flex-col lg:justify-center lg:p-14">
        {/* logo on the right, in the same column as the formula, on the same row as "Voltar ao site" */}
        <Link to="/" aria-label="Praxis, página inicial" className="absolute left-14 top-10 -ml-[5px]">
          <Logo size={34} textClassName="text-xl text-white" />
        </Link>
        <div aria-hidden>
          <FormulaLine focus={focus} className="whitespace-nowrap text-[clamp(2.4rem,3.6vw,4.6rem)]" />

          <div className="mt-8 min-h-[8.5rem]">
            <AnimatePresence mode="wait">
              {focus.variable ? (
                <motion.ul
                  key={focus.variable}
                  className="flex max-w-lg flex-wrap items-center gap-2"
                  initial="hidden"
                  animate="shown"
                  exit="hidden"
                  variants={{ shown: { transition: { staggerChildren: 0.035 } }, hidden: {} }}
                >
                  <motion.li variants={chip} className="mr-1 font-mono text-2xl text-white/40">
                    = {'{'}
                  </motion.li>
                  {focus.modules.map((m) => (
                    <motion.li
                      key={m.label}
                      variants={chip}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-sm text-white/85"
                    >
                      <m.icon size={14} className="text-[#6d94fa]" />
                      {m.label}
                    </motion.li>
                  ))}
                  <motion.li variants={chip} className="font-mono text-2xl text-white/40">
                    {'}'}
                  </motion.li>
                </motion.ul>
              ) : (
                <motion.p
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="max-w-md text-lg leading-relaxed text-white/55"
                >
                  {idleCaption}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </aside>
    </div>
  )
}

const chip = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.25 } },
}

function FormulaLine({ focus, className }: { focus: FunctionFocus; className?: string }) {
  return (
    <p className={`font-bold leading-none tracking-[-0.045em] ${className ?? ''}`}>
      <span className="text-white">Praxis</span>
      <span className="text-[#4f7df9]">(</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={focus.variable ?? 'x'}
          initial={{ opacity: 0, y: '0.35em' }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: '-0.35em' }}
          transition={{ duration: 0.2 }}
          className="inline-block text-[#4f7df9]"
        >
          {focus.variable ?? 'x'}
        </motion.span>
      </AnimatePresence>
      <span className="text-[#4f7df9]">)</span>
    </p>
  )
}
