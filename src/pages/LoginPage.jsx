import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { pesanError } from '../lib/errors'
import { validateLogin } from '../lib/validation'

export default function LoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [proses, setProses] = useState(false)
  const flash = location.state?.pesan
  const tujuan = location.state?.from || '/ternak'

  if (loading) {
    return (
      <main className="auth-shell">
        <p className="state-box" role="status">
          Memuat sesi...
        </p>
      </main>
    )
  }

  if (user) {
    return <Navigate to={tujuan} replace />
  }

  const ubah = (event) => {
    const { name, value } = event.target
    setForm((sebelumnya) => ({ ...sebelumnya, [name]: value }))
    if (errors[name]) {
      setErrors((sebelumnya) => ({ ...sebelumnya, [name]: undefined }))
    }
    if (error) {
      setError('')
    }
  }

  const kirim = async (event) => {
    event.preventDefault()
    const hasil = validateLogin(form)
    setErrors(hasil)
    if (Object.keys(hasil).length > 0) {
      setError('')
      return
    }

    setError('')
    setProses(true)
    try {
      await login(form.email.trim(), form.password)
      navigate(tujuan, { replace: true })
    } catch (err) {
      setError(pesanError(err))
    } finally {
      setProses(false)
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="auth-kicker">PAW II · Topik 26 Peternakan · 2428240094</p>
        <h1 className="auth-title">Masuk</h1>
        <p className="auth-subtitle">
          Masuk untuk mengelola data ternak. Akun admin dapat menghapus data.
        </p>

        {flash && (
          <p className="alert alert-success" role="status">
            {flash}
          </p>
        )}
        {error && (
          <p className="alert alert-error" role="alert">
            {error}
          </p>
        )}

        <form className="auth-form" onSubmit={kirim} noValidate>
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={ubah}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              required
            />
            {errors.email && (
              <p id="login-email-error" className="field-error">
                {errors.email}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={ubah}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? 'login-password-error' : undefined
              }
              required
            />
            {errors.password && (
              <p id="login-password-error" className="field-error">
                {errors.password}
              </p>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={proses}>
            {proses ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="auth-footer">
          Belum punya akun? <Link to="/register">Daftar di sini</Link>
        </p>
      </section>
    </main>
  )
}
