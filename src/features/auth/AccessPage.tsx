import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react'
import { Button, Input } from '../../components/ui'
import { isSupabase } from '../../lib/dataSource'
import { useAuth } from './AuthContext'
import { requestPasswordReset } from './api'
import { AuthShell } from './components/AuthShell'
import { SUPPORT_MODULES } from './demoAccounts'

// /acesso: the unlisted email + password entry (support team, and any real account).
// /login only offers the demo accounts.
export function AccessPage() {
  const { login, isAuthenticating, error, user, maintenanceNoCompany, noCompanySession } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [mode, setMode] = useState<'login' | 'forgot' | 'forgot-sent'>('login')
  const [resetEmail, setResetEmail] = useState('')
  const [resetSubmitting, setResetSubmitting] = useState(false)
  const [resetError, setResetError] = useState<string | null>(null)
  // true only after a submit on this page, so a session merely discovered on mount never
  // auto-continues as whichever account happened to still be signed in
  const [justAuthenticated, setJustAuthenticated] = useState(false)

  useEffect(() => {
    if (!justAuthenticated) return
    if (maintenanceNoCompany) navigate('/manutencao')
    else if (noCompanySession) navigate('/signup')
    else if (user) navigate('/dashboard')
  }, [justAuthenticated, maintenanceNoCompany, noCompanySession, user, navigate])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setJustAuthenticated(true)
    try {
      const authUser = await login(email, password)
      if (authUser) navigate('/dashboard')
    } catch {
      // surfaced through the auth context's error
    }
  }

  async function handleResetSubmit(e: FormEvent) {
    e.preventDefault()
    setResetError(null)
    setResetSubmitting(true)
    try {
      await requestPasswordReset(resetEmail.trim())
      setMode('forgot-sent')
    } catch (err) {
      setResetError(err instanceof Error ? err.message : 'Não foi possível enviar o link de recuperação.')
    } finally {
      setResetSubmitting(false)
    }
  }

  return (
    <AuthShell
      focus={{ variable: 'suporte', modules: SUPPORT_MODULES }}
      idleCaption=""
    >
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        {mode === 'login' && (
          <>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6d94fa]">Acesso restrito</p>
            <h1 className="mt-3 text-[clamp(2.2rem,4vw,3.2rem)] font-bold leading-[1.02] tracking-[-0.045em]">Entrar com e-mail</h1>
            <p className="mt-3 text-white/55">Para a equipe de suporte do Praxis e contas cadastradas.</p>

            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
              <Input
                label="E-mail"
                type="email"
                placeholder="voce@empresa.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Senha"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                endAdornment={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="rounded-sm p-1.5 text-white/40 hover:text-white"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                }
              />

              {isSupabase && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email)
                      setResetError(null)
                      setMode('forgot')
                    }}
                    className="text-sm font-medium text-[#6d94fa] hover:underline"
                  >
                    Esqueci minha senha
                  </button>
                </div>
              )}

              {error && justAuthenticated && (
                <div role="alert" className="flex items-center gap-2 rounded-md bg-error-bg px-3 py-2 text-sm text-error-foreground">
                  <AlertCircle size={16} className="shrink-0" />
                  {error}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={isAuthenticating}
                className="mt-2 shadow-[0_0_0_0_rgba(79,125,249,0.5)] transition-shadow hover:shadow-[0_0_28px_4px_rgba(79,125,249,0.4)]"
              >
                {isAuthenticating && <Loader2 size={18} className="animate-spin" />}
                {isAuthenticating ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>

            <p className="mt-8 text-sm text-white/45">
              Recebeu um código de convite?{' '}
              <Link to="/signup" className="font-medium text-[#6d94fa] hover:underline">
                Criar conta
              </Link>
            </p>
          </>
        )}

        {mode === 'forgot' && (
          <>
            <h1 className="text-[clamp(2rem,3.6vw,2.8rem)] font-bold leading-[1.05] tracking-[-0.045em]">Recuperar senha</h1>
            <p className="mt-3 text-white/55">Enviamos um link para você criar uma nova senha.</p>

            <form onSubmit={handleResetSubmit} className="mt-8 flex flex-col gap-4">
              <Input
                label="E-mail"
                type="email"
                placeholder="voce@empresa.com"
                autoComplete="email"
                required
                autoFocus
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
              {resetError && (
                <div role="alert" className="flex items-center gap-2 rounded-md bg-error-bg px-3 py-2 text-sm text-error-foreground">
                  <AlertCircle size={16} className="shrink-0" />
                  {resetError}
                </div>
              )}
              <Button type="submit" size="lg" disabled={resetSubmitting} className="mt-2">
                {resetSubmitting && <Loader2 size={18} className="animate-spin" />}
                {resetSubmitting ? 'Enviando...' : 'Enviar link de recuperação'}
              </Button>
              <button type="button" onClick={() => setMode('login')} className="text-sm font-medium text-white/50 hover:text-white">
                Voltar
              </button>
            </form>
          </>
        )}

        {mode === 'forgot-sent' && (
          <>
            <h1 className="text-[clamp(2rem,3.6vw,2.8rem)] font-bold leading-[1.05] tracking-[-0.045em]">Verifique seu e-mail</h1>
            <p className="mt-3 text-white/55">
              Se houver uma conta para <span className="text-white/85">{resetEmail}</span>, enviamos um link de recuperação. Abra o
              e-mail e siga o link para criar uma nova senha.
            </p>
            <button type="button" onClick={() => setMode('login')} className="mt-6 text-sm font-medium text-[#6d94fa] hover:underline">
              Voltar
            </button>
          </>
        )}
      </motion.div>
    </AuthShell>
  )
}
