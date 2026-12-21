import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const keluar = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <div>
            <p className="brand-kicker">PAW II · Topik 26</p>
            <h1 className="brand-title">
              <Link to="/ternak">Peternakan 2428240094</Link>
            </h1>
          </div>

          <nav className="main-nav" aria-label="Navigasi utama">
            <NavLink to="/ternak" end>
              Daftar Ternak
            </NavLink>
            <NavLink to="/ternak/baru">Tambah Ternak</NavLink>
          </nav>

          <div className="user-area">
            <span className="user-name">{user?.nama}</span>
            <span className={`badge role-${user?.role}`}>{user?.role}</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={keluar}
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="container main-content">
        <Outlet />
      </main>
    </div>
  )
}
