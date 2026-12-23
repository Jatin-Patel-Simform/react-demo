import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Alert } from '../../components/common/Alert'
import { Icon } from '../../components/common/Icon'
import { ThemeToggle } from '../../components/common/ThemeToggle'
import { useAuth } from '../../context/AuthContext'
import { getErrorMessage } from '../../utils/errors'

export function LoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams() // reads ?expired=1 from the URL
  const expired = params.get('expired') === '1'

  // Controlled inputs: React state holds what the user typed.
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Already signed in? Go to the dashboard.
  if (!loading && user) return <Navigate to="/" replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault() // stop the browser's normal full-page form post
    if (!userName.trim() || !password) {
      setError('Enter your username and password.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      await login({ userName: userName.trim(), password })
      navigate('/')
    } catch (err) {
      setError(getErrorMessage(err))
      setPassword('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-wrap">
      <section className="login-hero" aria-hidden="true">
        <div className="brand-mark mb-4" style={{ width: 48, height: 48 }}><Icon name="wrench" size={24} /></div>
        <h2>Run your service desk with clarity.</h2>
        <p>Track customers, create service orders and keep every job moving from pending to done.</p>
      </section>
      <section className="login-panel">
        <div className="position-absolute top-0 end-0 m-3"><ThemeToggle className="icon-btn-light" /></div>
        <div className="inner">
          <h1 className="h3 mb-1">Welcome back</h1>
          <p className="text-muted mb-4">Sign in to continue to Service Desk.</p>
          {expired && <Alert variant="warning">Your session expired. Please sign in again.</Alert>}
          {error && <Alert variant="danger">{error}</Alert>}
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="userName" className="form-label">Username</label>
              <input id="userName" className="form-control" autoComplete="username" value={userName}
                onChange={(e) => setUserName(e.target.value)} autoFocus />
            </div>
            <div className="mb-4">
              <label htmlFor="password" className="form-label">Password</label>
              <input id="password" type="password" className="form-control" autoComplete="current-password"
                value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button className="btn btn-primary w-100 py-2" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
