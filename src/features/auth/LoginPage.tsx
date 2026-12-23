import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '../../components/ui'
import '../landing/fx/landing.css'
import { useAuth } from './AuthContext'
import { DEMO_ACCOUNTS, DEMO_COMPANY, type DemoAccount } from './demoAccounts'

// /login: no form, only the three demo accounts, one click each. Same notation as the landing:
// a person goes in, their access comes out. The email + password form lives at /acesso.
export function LoginPage() {
  const { login, error } = useAuth()
  const navigate = useNavigate()
  const [entering, setEntering] = useState<string | null>(null)

  async function enter(account: DemoAccount) {
    setEntering(account.id)
    try {
      const user = await login(account.email, account.password)
      if (user) navigate('/dashboard')
    } catch {
      // surfaced through the auth context's error
    } finally {
      setEntering(null)
    }
  }

  return (
    <div className="dark fx">
      <div className="fx-login fx-wrap">
        <header>
          <Link to="/">
            <ArrowLeft size={18} aria-hidden />
            Voltar ao site
          </Link>
          <Link to="/" aria-label="Praxis, página inicial">
            <Logo textClassName="text-xl" />
          </Link>
        </header>
        <main>
          <h1>Quem entra hoje?</h1>
          <p>Cada pessoa vê um Praxis diferente. Empresa de exemplo: {DEMO_COMPANY}.</p>
          <ul>
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.id}>
                <button
                  type="button"
                  onClick={() => enter(account)}
                  disabled={entering !== null}
                  aria-busy={entering === account.id}
                  aria-label={`Entrar como ${account.name}, ${account.variable}`}
                >
                  <span>
                    Praxis(<i>{account.name.split(' ')[0]}</i>)
                  </span>
                  <span>= {entering === account.id ? 'entrando…' : `${account.variable}, ${account.modules.length} telas`}</span>
                </button>
              </li>
            ))}
          </ul>
          {error && entering === null && (
            <p role="alert" className="fx-login-error">
              {error}
            </p>
          )}
        </main>
      </div>
    </div>
  )
}
