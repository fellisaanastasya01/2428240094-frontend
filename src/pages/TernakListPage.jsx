import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ambilTernak, hapusTernak } from '../api'
import { useAuth } from '../auth/AuthContext'
import { pesanError } from '../lib/errors'

export default function TernakListPage() {
  const { user } = useAuth()
  const admin = user?.role === 'admin'
  const [ternak, setTernak] = useState([])
  const [filterStatus, setFilterStatus] = useState('')
  const [sort, setSort] = useState('kodeTernak')
  const [refreshKey, setRefreshKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pesan, setPesan] = useState('')

  useEffect(() => {
    let aktif = true
    ambilTernak({
      status: filterStatus || undefined,
      sort,
      limit: 100,
    })
      .then((data) => {
        if (!aktif) return
        setTernak(data)
        setError('')
      })
      .catch((err) => {
        if (!aktif) return
        setTernak([])
        setError(pesanError(err))
      })
      .finally(() => {
        if (aktif) setLoading(false)
      })

    return () => {
      aktif = false
    }
  }, [filterStatus, sort, refreshKey])

  const ubahFilter = (event) => {
    setLoading(true)
    setError('')
    setPesan('')
    setFilterStatus(event.target.value)
  }

  const ubahSort = (event) => {
    setLoading(true)
    setError('')
    setPesan('')
    setSort(event.target.value)
  }

  const hapus = async (item) => {
    const yakin = window.confirm(
      `Hapus ternak "${item.nama}" (${item.kodeTernak})? Tindakan ini tidak dapat dibatalkan.`,
    )
    if (!yakin) return
    setError('')
    setPesan('')
    setLoading(true)
    try {
      await hapusTernak(item._id)
      setPesan(`Ternak "${item.nama}" berhasil dihapus.`)
      setRefreshKey((nilai) => nilai + 1)
    } catch (err) {
      setError(pesanError(err))
      setLoading(false)
    }
  }

  return (
    <>
      <header className="page-head">
        <div>
          <h2>Daftar Ternak</h2>
          <p>Data ternak dari API Peternakan.</p>
        </div>
        <Link to="/ternak/baru" className="btn btn-primary">
          Tambah Ternak
        </Link>
      </header>

      {pesan && (
        <p className="alert alert-success" role="status">
          {pesan}
        </p>
      )}
      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}

      <div className="toolbar panel toolbar-panel">
        <div className="field">
          <label htmlFor="filter-status">Filter status</label>
          <select id="filter-status" value={filterStatus} onChange={ubahFilter}>
            <option value="">Semua status</option>
            <option value="sehat">Sehat</option>
            <option value="dirawat">Dirawat</option>
            <option value="sakit">Sakit</option>
            <option value="mati">Mati</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="sort-ternak">Urutkan</label>
          <select id="sort-ternak" value={sort} onChange={ubahSort}>
            <option value="kodeTernak">Kode (A–Z)</option>
            <option value="beratKG">Berat (terkecil)</option>
            <option value="-beratKG">Berat (terbesar)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="state-box" role="status">
          Memuat data ternak...
        </p>
      ) : (
        <>
          {ternak.length === 0 && !error && (
            <p className="state-box">
              {filterStatus
                ? 'Tidak ada ternak dengan status tersebut.'
                : 'Belum ada data ternak.'}
            </p>
          )}

          {ternak.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Nama</th>
                    <th>Berat</th>
                    <th>Status</th>
                    <th>Kandang</th>
                    <th>Ras</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {ternak.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.kodeTernak}</strong>
                      </td>
                      <td>{item.nama}</td>
                      <td>{item.beratKG} kg</td>
                      <td>
                        <span className={`badge status-${item.status}`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <div>{item.kandang?.kode}</div>
                        <div className="muted">{item.kandang?.lokasi}</div>
                      </td>
                      <td>{item.ras?.nama || '-'}</td>
                      <td>
                        <div className="table-actions">
                          <Link
                            to={`/ternak/${item._id}`}
                            className="btn btn-sm btn-ghost"
                          >
                            Detail
                          </Link>
                          <Link
                            to={`/ternak/${item._id}/ubah`}
                            className="btn btn-sm btn-ghost"
                          >
                            Ubah
                          </Link>
                          {admin && (
                            <button
                              type="button"
                              className="btn btn-sm btn-danger"
                              onClick={() => hapus(item)}
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  )
}
