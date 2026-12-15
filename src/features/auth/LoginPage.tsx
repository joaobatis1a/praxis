import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from './AuthContext'
import { AuthShell, type FunctionFocus } from './components/AuthShell'
import { DEMO_ACCOUNTS, DEMO_COMPANY, DEMO_PASSWORD, type DemoAccount } from './demoAccounts'

const IDLE: FunctionFocus = { variable: null, modules: [] }

// /login: no form, only the three demo accounts, one click each (same pattern as the
// Confluência and Benevo entry screens). The email + password form lives at /acesso.
export function LoginPage() {
  const { login, error } = useAuth()
  const navigate = useNavigate()
  const [hovered, setHovered] = useState<DemoAccount | null>(null)
  const [entering, setEntering] = useState<string | null>(null)
  const [localError, setLocalError] = useState<string | null>(null)

  async function enter(account: DemoAccount) {
    if (!DEMO_PASSWORD) {
      setLocalError('As contas de demonstração não estão disponíveis agora.')
      return
    }
    setLocalError(null)
    setEntering(account.email)
    try {
      const user = await login(account.email, DEMO_PASSWORD)
      if (user) navigate('/dashboard')
    } catch {
      // surfaced through the auth context's error
    } finally {
      setEntering(null)
    }
  }

  const focus: FunctionFocus = hovered ? { variable: hovered.variable, modules: hovered.modules } : IDLE
  const shownError = localError ?? (entering === null ? error : null)

  return (
    <AuthShell focus={focus} idleCaption="Uma função: entra uma pessoa, sai tudo o que ela precisa para trabalhar. Escolha quem você vai ser.">
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[clamp(2.2rem,4vw,3.2rem)] font-bold leading-[1.02] tracking-[-0.045em]"
      >
        Quem você vai ser hoje?
      </motion.h1>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.08 }} className="mt-3 text-white/55">
        Entre na {DEMO_COMPANY}, uma empresa de demonstração, com um clique.
      </motion.p>

      <ul className="mt-7 space-y-2.5" onMouseLeave={() => setHovered(null)}>
        {DEMO_ACCOUNTS.map((account, i) => {
          const busy = entering === account.email
          return (
            <motion.li key={account.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.07 }}>
              <button
                type="button"
                onClick={() => enter(account)}
                onMouseEnter={() => setHovered(account)}
                onFocus={() => setHovered(account)}
                onBlur={() => setHovered(null)}
                disabled={entering !== null}
                aria-label={`Entrar como ${account.role.toLowerCase()}, ${account.name}`}
                className="group flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4f7df9]/50 hover:bg-white/[0.06] hover:shadow-[0_20px_40px_-24px_rgba(79,125,249,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f7df9] disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#4f7df9]/15 text-sm font-semibold tracking-wide text-[#8fb0ff] transition-colors group-hover:bg-[#4f7df9] group-hover:text-white">
                  {account.initials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <b className="text-lg font-semibold tracking-[-0.02em] text-white">{account.role}</b>
                    <span className="text-sm text-white/45">
                      {account.name} · {account.area}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-sm text-white/60">{busy ? 'Entrando…' : account.does}</span>
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-white/70 transition-all duration-200 group-hover:-rotate-45 group-hover:bg-[#4f7df9] group-hover:text-white">
                  {busy ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                </span>
              </button>
            </motion.li>
          )
        })}
      </ul>

      {shownError && (
        <p role="alert" className="mt-4 flex items-center gap-2 rounded-xl bg-error-bg px-4 py-3 text-sm text-error-foreground">
          <AlertCircle size={16} className="shrink-0" />
          {shownError}
        </p>
      )}

      <p className="mt-8 text-xs leading-relaxed text-white/35">
        Os dados desta empresa são fictícios e podem ser alterados por quem estiver testando.
      </p>
    </AuthShell>
  )
}
