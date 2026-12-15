import { Navigate, Route, Routes } from 'react-router-dom'
import { LandingPage } from './features/landing/LandingPage'
import { LoginPage } from './features/auth/LoginPage'
import { AccessPage } from './features/auth/AccessPage'
import { SignupPage } from './features/auth/SignupPage'
import { ResetPasswordPage } from './features/auth/ResetPasswordPage'
import { TermsPage } from './features/legal/TermsPage'
import { PrivacyPage } from './features/legal/PrivacyPage'
import { ProtectedRoute } from './features/auth/ProtectedRoute'
import { RequireCompanyProfile } from './features/auth/RequireCompanyProfile'
import { DesignSystemPage } from './pages/DesignSystemPage'
import { AppLayout } from './features/dashboard/AppLayout'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { UsersPage } from './features/users/UsersPage'
import { RequireRole } from './features/auth/RequireRole'
import { RolesPermissionsPage } from './features/roles/RolesPermissionsPage'
import { LibraryPage } from './features/library/LibraryPage'
import { ProceduresPage } from './features/procedures/ProceduresPage'
import { NoticesPage } from './features/notices/NoticesPage'
import { NotificationsPage } from './features/notifications/NotificationsPage'
import { SettingsPage } from './features/settings/SettingsPage'
import { ProfilePage } from './features/settings/ProfilePage'
import { SupportPage } from './features/support/SupportPage'
import { MaintenancePage } from './features/maintenance/MaintenancePage'
import { MaintenanceTeamPage } from './features/maintenance/MaintenanceTeamPage'
import { AuditLogPage } from './features/audit/AuditLogPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      {/* unlisted email + password entry (support team); /login only lists the demo accounts */}
      <Route path="/acesso" element={<AccessPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/redefinir-senha" element={<ResetPasswordPage />} />
      <Route path="/termos" element={<TermsPage />} />
      <Route path="/privacidade" element={<PrivacyPage />} />
      <Route path="/design-system" element={<DesignSystemPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route element={<RequireCompanyProfile />}>
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route element={<RequireRole roles={['admin', 'gestor']} />}>
              <Route path="/usuarios" element={<UsersPage />} />
            </Route>
            <Route element={<RequireRole roles={['admin']} />}>
              <Route path="/cargos" element={<RolesPermissionsPage />} />
            </Route>
            <Route path="/biblioteca" element={<LibraryPage />} />
            <Route path="/procedimentos" element={<ProceduresPage />} />
            <Route path="/avisos" element={<NoticesPage />} />
            <Route element={<RequireRole roles={['admin', 'gestor']} />}>
              <Route path="/atividade" element={<AuditLogPage />} />
            </Route>
            <Route path="/notificacoes" element={<NotificationsPage />} />
            <Route path="/configuracoes" element={<SettingsPage />} />
          </Route>

          {/* reachable both by normal company users and by a maintenance account with no company (maintenanceNoCompany) */}
          <Route path="/suporte" element={<SupportPage />} />
          <Route path="/manutencao" element={<MaintenancePage />} />
          <Route path="/time" element={<MaintenanceTeamPage />} />
          <Route path="/perfil" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
