import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { pesanError } from '../lib/errors'
import { validateRegister } from '../lib/validation'

const formAwal = {
  nama: '',
  email: '',
  password: '',
  konfirmasi: '',
  alamat: { jalan: '', kota: '', kodePos: '' },
}

export default function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(formAwal)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [proses, setProses] = useState(false)

  if (user) {
    return <Navigate to="/ternak" replace />
  }

  const ubah = (event) => {
    const { name, value } = event.target
    if (name.startsWith('alamat.')) {
      const field = name.slice('alamat.'.length)
      setForm((sebelumnya) => ({
        ...sebelumnya,
        alamat: { ...sebelumnya.alamat, [field]: value },
      }))
      return
    }
    setForm((sebelumnya) => ({ ...sebelumnya, [name]: value }))
  }

  const kirim = async (event) => {
    event.preventDefault()
    const hasil = validateRegister(form)
    setErrors(hasil)
    if (Object.keys(hasil).length > 0) return

    setError('')
    setProses(true)
    try {
      await register({
        nama: form.nama.trim(),
        email: form.email.trim(),
        password: form.password,
        alamat: {
          jalan: form.alamat.jalan.trim(),
          kota: form.alamat.kota.trim(),
          kodePos: form.alamat.kodePos.trim(),
        },
      })
      navigate('/login', {
        state: { pesan: 'Registrasi berhasil. Silakan login.' },
      })
    } catch (err) {
      setError(pesanError(err))
    } finally {
      setProses(false)
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card auth-card-wide">
        <p className="auth-kicker">PAW II · Topik 26 Peternakan · 2428240094</p>
        <h1 className="auth-title">Daftar Akun</h1>
        <p className="auth-subtitle">
          Buat akun baru. Akun baru selalu memiliki role user.
        </p>

        {error && (
          <p className="alert alert-error" role="alert">
            {error}
          </p>
        )}

        <form className="auth-form" onSubmit={kirim} noValidate>
          <div className="form-grid">
            <div className="field full">
              <label htmlFor="register-nama">Nama lengkap</label>
              <input
                id="register-nama"
                name="nama"
                type="text"
                autoComplete="name"
                value={form.nama}
                onChange={ubah}
                aria-invalid={Boolean(errors.nama)}
                aria-describedby={
                  errors.nama ? 'register-nama-error' : undefined
                }
                required
              />
              {errors.nama && (
                <p id="register-nama-error" className="field-error">
                  {errors.nama}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={ubah}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? 'register-email-error' : undefined
                }
                required
              />
              {errors.email && (
                <p id="register-email-error" className="field-error">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={ubah}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? 'register-password-error' : undefined
                }
                required
              />
              {errors.password && (
                <p id="register-password-error" className="field-error">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="field full">
              <label htmlFor="register-konfirmasi">Konfirmasi password</label>
              <input
                id="register-konfirmasi"
                name="konfirmasi"
                type="password"
                autoComplete="new-password"
                value={form.konfirmasi}
                onChange={ubah}
                aria-invalid={Boolean(errors.konfirmasi)}
                aria-describedby={
                  errors.konfirmasi ? 'register-konfirmasi-error' : undefined
                }
                required
              />
              {errors.konfirmasi && (
                <p id="register-konfirmasi-error" className="field-error">
                  {errors.konfirmasi}
                </p>
              )}
            </div>
          </div>

          <fieldset className="form-fieldset">
            <legend>Alamat</legend>
            <div className="form-grid">
              <div className="field full">
                <label htmlFor="register-alamat-jalan">Jalan</label>
                <input
                  id="register-alamat-jalan"
                  name="alamat.jalan"
                  type="text"
                  autoComplete="street-address"
                  value={form.alamat.jalan}
                  onChange={ubah}
                  aria-invalid={Boolean(errors['alamat.jalan'])}
                  aria-describedby={
                    errors['alamat.jalan']
                      ? 'register-alamat-jalan-error'
                      : undefined
                  }
                  required
                />
                {errors['alamat.jalan'] && (
                  <p id="register-alamat-jalan-error" className="field-error">
                    {errors['alamat.jalan']}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="register-alamat-kota">Kota</label>
                <input
                  id="register-alamat-kota"
                  name="alamat.kota"
                  type="text"
                  autoComplete="address-level2"
                  value={form.alamat.kota}
                  onChange={ubah}
                  aria-invalid={Boolean(errors['alamat.kota'])}
                  aria-describedby={
                    errors['alamat.kota']
                      ? 'register-alamat-kota-error'
                      : undefined
                  }
                  required
                />
                {errors['alamat.kota'] && (
                  <p id="register-alamat-kota-error" className="field-error">
                    {errors['alamat.kota']}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="register-alamat-kodePos">Kode pos</label>
                <input
                  id="register-alamat-kodePos"
                  name="alamat.kodePos"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={5}
                  value={form.alamat.kodePos}
                  onChange={ubah}
                  aria-invalid={Boolean(errors['alamat.kodePos'])}
                  aria-describedby={
                    errors['alamat.kodePos']
                      ? 'register-alamat-kodePos-error'
                      : undefined
                  }
                  required
                />
                {errors['alamat.kodePos'] && (
                  <p id="register-alamat-kodePos-error" className="field-error">
                    {errors['alamat.kodePos']}
                  </p>
                )}
              </div>
            </div>
          </fieldset>

          <button type="submit" className="btn btn-primary" disabled={proses}>
            {proses ? 'Mendaftarkan...' : 'Daftar'}
          </button>
        </form>

        <p className="auth-footer">
          Sudah punya akun? <Link to="/login">Masuk di sini</Link>
        </p>
      </section>
    </main>
  )
}
