import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { LoadingState } from '../common/LoadingState'

// Only shows the pages inside it to signed-in users. (UX only: the API does the real security check.)
export function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingState label="Checking session…" />
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}
