import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext, type AuthContextValue } from '../../context/AuthContext'
import { ProtectedRoute } from './ProtectedRoute'

function renderWith(auth: Partial<AuthContextValue>) {
  const value: AuthContextValue = {
    user: null, loading: false, login: vi.fn(), logout: vi.fn(), ...auth,
  }
  return render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={['/secret']}>
        <Routes>
          <Route path="/login" element={<div>Login page</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/secret" element={<div>Secret page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('ProtectedRoute', () => {
  it('redirects signed-out users to /login', () => {
    renderWith({ user: null })
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('renders the page for a signed-in user', () => {
    renderWith({ user: { userName: 'admin', displayName: 'Admin' } })
    expect(screen.getByText('Secret page')).toBeInTheDocument()
  })

  it('shows a loading state while the session is being checked', () => {
    renderWith({ loading: true })
    expect(screen.getByText(/checking session/i)).toBeInTheDocument()
  })
})
