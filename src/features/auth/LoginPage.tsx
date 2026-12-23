import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { GoLink } from '../../components/ui/GoLink'
import { LogoMark } from '../../components/ui/LogoMark'
import { useGo } from '../../lib/useGo'
import { Dots } from '../landing/fx/Dots'
import '../landing/fx/landing.css'
import { useAuth } from './AuthContext'
import { DEMO_ACCOUNTS, DEMO_COMPANY, type DemoAccount } from './demoAccounts'

// /login: no form, only the three demo accounts, one click each. Same notation as the landing:
// a person goes in, their access comes out. The email + password form lives at /acesso.
export function LoginPage() {
  const { login, error } = useAuth()
  const go = useGo()
  const [entering, setEntering] = useState<string | null>(null)

  async function enter(account: DemoAccount) {
    setEntering(account.id)
    try {
      const user = await login(account.email, account.password)
      if (user) {
        // the chosen row stays open on screen until the dashboard takes its place
        go('/dashboard', '#2456dc')
        return
      }
    } catch {
      // surfaced through the auth context's error
    }
    setEntering(null)
  }

  return (
    <div className="dark fx">
      <Dots />
      <div className="fx-login fx-wrap">
        <header>
          {/* one icon at each end of the same line: the way back and the brand */}
          <GoLink to="/">
            <ArrowLeft size={24} aria-hidden />
            Voltar ao site
          </GoLink>
          <GoLink to="/" aria-label="Praxis, página inicial">
            <LogoMark size={46} />
          </GoLink>
        </header>
        <main>
          <h1>Quem entra hoje?</h1>
          <p className="fx-quiet">Cada pessoa vê um Praxis diferente. Empresa de exemplo: {DEMO_COMPANY}.</p>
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
                  <span className="fx-quiet">= {entering === account.id ? 'entrando…' : `${account.variable}, ${account.modules.length} telas`}</span>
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
