import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ambilTernakById, hapusTernak } from '../api'
import { useAuth } from '../auth/AuthContext'
import { pesanError } from '../lib/errors'

export default function TernakDetailPage() {
  const { id } = useParams()
  return <DetailTernak key={id} id={id} />
}

function DetailTernak({ id }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const admin = user?.role === 'admin'
  const [ternak, setTernak] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [proses, setProses] = useState(false)

  useEffect(() => {
    let aktif = true
    ambilTernakById(id)
      .then((data) => {
        if (!aktif) return
        setTernak(data)
      })
      .catch((err) => {
        if (!aktif) return
        setError(pesanError(err))
      })
      .finally(() => {
        if (aktif) setLoading(false)
      })

    return () => {
      aktif = false
    }
  }, [id])

  const hapus = async () => {
    const yakin = window.confirm(
      `Hapus ternak "${ternak.nama}" (${ternak.kodeTernak})? Tindakan ini tidak dapat dibatalkan.`,
    )
    if (!yakin) return
    setError('')
    setProses(true)
    try {
      await hapusTernak(id)
      navigate('/ternak')
    } catch (err) {
      setError(pesanError(err))
      setProses(false)
    }
  }

  if (loading) {
    return (
      <p className="state-box" role="status">
        Memuat detail ternak...
      </p>
    )
  }

  if (!ternak) {
    return (
      <section className="panel">
        <p className="alert alert-error" role="alert">
          {error || 'Ternak tidak ditemukan.'}
        </p>
        <Link to="/ternak" className="btn btn-ghost">
          Kembali ke daftar
        </Link>
      </section>
    )
  }

  return (
    <>
      <header className="page-head">
        <div>
          <p className="page-kicker">Detail Ternak</p>
          <h2>{ternak.nama}</h2>
          <p>Kode ternak: {ternak.kodeTernak}</p>
        </div>
        <Link to="/ternak" className="btn btn-ghost">
          Kembali
        </Link>
      </header>

      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}

      <section className="panel">
        <dl className="detail-grid">
          <div className="detail-item">
            <dt>Kode Ternak</dt>
            <dd>{ternak.kodeTernak}</dd>
          </div>
          <div className="detail-item">
            <dt>Nama</dt>
            <dd>{ternak.nama}</dd>
          </div>
          <div className="detail-item">
            <dt>Berat</dt>
            <dd>{ternak.beratKG} kg</dd>
          </div>
          <div className="detail-item">
            <dt>Status</dt>
            <dd>
              <span className={`badge status-${ternak.status}`}>
                {ternak.status}
              </span>
            </dd>
          </div>
          <div className="detail-item">
            <dt>Kode Kandang</dt>
            <dd>{ternak.kandang?.kode || '-'}</dd>
          </div>
          <div className="detail-item">
            <dt>Lokasi Kandang</dt>
            <dd>{ternak.kandang?.lokasi || '-'}</dd>
          </div>
          <div className="detail-item">
            <dt>Ras</dt>
            <dd>{ternak.ras?.nama || '-'}</dd>
          </div>
          <div className="detail-item">
            <dt>Asal Daerah Ras</dt>
            <dd>{ternak.ras?.asalDaerah || '-'}</dd>
          </div>
        </dl>

        <div className="detail-actions">
          <Link to={`/ternak/${id}/ubah`} className="btn btn-primary">
            Ubah
          </Link>
          {admin && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={hapus}
              disabled={proses}
            >
              {proses ? 'Menghapus...' : 'Hapus'}
            </button>
          )}
        </div>
      </section>
    </>
  )
}
