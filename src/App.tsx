import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import { useAuthStore } from './stores/authStore'
import LoginPage    from './pages/LoginPage'
import RegistroPage from './pages/RegistroPage'
import HomePage     from './pages/HomePage'
import PublicarPage from './pages/PublicarPage'
import './App.css'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { session, perfil, loading } = useAuthStore()
  if (loading) return <div className="loading-screen">Cargando...</div>
  if (!session) return <Navigate to="/login" replace />
  if (!perfil)  return <Navigate to="/registro" replace />
  return <>{children}</>
}

function RequireSession({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuthStore()
  if (loading) return <div className="loading-screen">Cargando...</div>
  if (!session) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  useAuth()

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={
          <RequireSession>
            <RegistroPage />
          </RequireSession>
        } />
        <Route path="/" element={
          <RequireAuth>
            <HomePage />
          </RequireAuth>
        } />
        <Route path="/publicar" element={
          <RequireAuth>
            <PublicarPage />
          </RequireAuth>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
