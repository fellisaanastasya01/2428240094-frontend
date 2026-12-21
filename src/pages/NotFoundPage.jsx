import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="notfound-shell">
      <section className="notfound-card">
        <p className="notfound-code">404</p>
        <h1>Halaman tidak ditemukan</h1>
        <p>Alamat yang Anda buka tidak tersedia.</p>
        <Link to="/ternak" className="btn btn-primary">
          Kembali ke daftar ternak
        </Link>
      </section>
    </main>
  )
}
