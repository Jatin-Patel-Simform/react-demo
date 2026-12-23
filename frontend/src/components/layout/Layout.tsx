import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Icon } from '../common/Icon'
import { ThemeToggle } from '../common/ThemeToggle'

// Shared page frame: sidebar + top bar. <Outlet /> is where the current page is shown
// (like the content placeholder of a master page).
export function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false) // only used on phones

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  const initials = (user?.displayName ?? '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
  const linkClass = ({ isActive }: { isActive: boolean }) => `side-link ${isActive ? 'active' : ''}`

  return (
    <div className="shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-mark"><Icon name="wrench" size={18} /></span>
          Service Desk
        </div>
        <div className="side-label">Workspace</div>
        <nav>
          <NavLink to="/" end className={linkClass} onClick={() => setMenuOpen(false)}><Icon name="dashboard" size={18} /> Dashboard</NavLink>
          <NavLink to="/customers" className={linkClass} onClick={() => setMenuOpen(false)}><Icon name="users" size={18} /> Customers</NavLink>
          <NavLink to="/orders" className={linkClass} onClick={() => setMenuOpen(false)}><Icon name="clipboard" size={18} /> Service orders</NavLink>
        </nav>
        <div className="side-footer">
          <span className="avatar" aria-hidden="true">{initials}</span>
          <div className="who text-truncate">
            <div className="text-white fw-semibold text-truncate" aria-label="Signed-in user">{user?.displayName}</div>
            <small>@{user?.userName}</small>
          </div>
          <ThemeToggle />
          <button className="icon-btn" onClick={handleLogout} aria-label="Log out" title="Log out">
            <Icon name="logout" size={18} />
          </button>
        </div>
      </aside>
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}

      <div className="content">
        <header className="topbar-mobile">
          <button className="btn btn-outline-secondary btn-sm" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Icon name="menu" size={18} />
          </button>
          <strong className="me-auto">Service Desk</strong>
          <ThemeToggle className="icon-btn-light" />
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
