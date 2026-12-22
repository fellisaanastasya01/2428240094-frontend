import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ambilRas,
  ambilTernakById,
  buatRas,
  buatTernak,
  ubahTernak,
} from '../api'
import { pesanError } from '../lib/errors'
import { RAS_BARU, validateRasBaru, validateTernak } from '../lib/validation'

const formAwal = {
  kodeTernak: '',
  nama: '',
  beratKG: '',
  status: 'sehat',
  kandang: { kode: '', lokasi: '' },
  ras: '',
}

export default function TernakFormPage() {
  const { id } = useParams()
  return <FormTernak key={id || 'baru'} id={id} />
}

function FormTernak({ id }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(formAwal)
  const [rasList, setRasList] = useState([])
  const [loading, setLoading] = useState(true)
  const [muatError, setMuatError] = useState('')
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [proses, setProses] = useState(false)
  const [rasBaruTerbuka, setRasBaruTerbuka] = useState(false)
  const [rasBaru, setRasBaru] = useState({ nama: '', asalDaerah: '' })
  const [rasBaruErrors, setRasBaruErrors] = useState({})
  const [rasBaruError, setRasBaruError] = useState('')
  const [rasBaruProses, setRasBaruProses] = useState(false)
  const [rasSebelumnya, setRasSebelumnya] = useState('')
  const [infoRas, setInfoRas] = useState('')
  const inputRasNamaRef = useRef(null)

  useEffect(() => {
    if (rasBaruTerbuka) inputRasNamaRef.current?.focus()
  }, [rasBaruTerbuka])

  useEffect(() => {
    let aktif = true
    Promise.all([ambilRas(), id ? ambilTernakById(id) : Promise.resolve(null)])
      .then(([rasData, data]) => {
        if (!aktif) return
        setRasList(rasData)
        if (data) {
          setForm({
            kodeTernak: data.kodeTernak ?? '',
            nama: data.nama ?? '',
            beratKG: data.beratKG ?? '',
            status: data.status ?? 'sehat',
            kandang: {
              kode: data.kandang?.kode ?? '',
              lokasi: data.kandang?.lokasi ?? '',
            },
            ras: data.ras?._id || data.ras || '',
          })
        }
      })
      .catch((err) => {
        if (!aktif) return
        setMuatError(pesanError(err))
      })
      .finally(() => {
        if (aktif) setLoading(false)
      })

    return () => {
      aktif = false
    }
  }, [id])

  const ubah = (event) => {
    const { name, value } = event.target
    if (name === 'ras') {
      if (value === RAS_BARU) {
        setRasSebelumnya(form.ras === RAS_BARU ? '' : form.ras)
        setRasBaru({ nama: '', asalDaerah: '' })
        setRasBaruErrors({})
        setRasBaruError('')
        setInfoRas('')
        setRasBaruTerbuka(true)
        setForm((sebelumnya) => ({ ...sebelumnya, ras: RAS_BARU }))
        return
      }
      setRasBaruTerbuka(false)
      setRasBaruErrors({})
      setRasBaruError('')
      setInfoRas('')
      setForm((sebelumnya) => ({ ...sebelumnya, ras: value }))
      return
    }
    if (name.startsWith('kandang.')) {
      const field = name.slice('kandang.'.length)
      setForm((sebelumnya) => ({
        ...sebelumnya,
        kandang: { ...sebelumnya.kandang, [field]: value },
      }))
      return
    }
    setForm((sebelumnya) => ({ ...sebelumnya, [name]: value }))
  }

  const ubahRasBaru = (event) => {
    const { name, value } = event.target
    setRasBaru((sebelumnya) => ({ ...sebelumnya, [name]: value }))
    if (rasBaruErrors[name]) {
      setRasBaruErrors((sebelumnya) => ({ ...sebelumnya, [name]: '' }))
    }
  }

  const batalRasBaru = () => {
    setRasBaruTerbuka(false)
    setRasBaru({ nama: '', asalDaerah: '' })
    setRasBaruErrors({})
    setRasBaruError('')
    setForm((sebelumnya) => ({ ...sebelumnya, ras: rasSebelumnya }))
  }

  const simpanRasBaru = async () => {
    const hasil = validateRasBaru(rasBaru)
    setRasBaruErrors(hasil)
    if (Object.keys(hasil).length > 0) return

    setRasBaruError('')
    setRasBaruProses(true)
    try {
      const baru = await buatRas({
        nama: rasBaru.nama.trim(),
        asalDaerah: rasBaru.asalDaerah.trim(),
      })
      setRasList((daftar) =>
        [...daftar, baru].sort((a, b) => a.nama.localeCompare(b.nama, 'id')),
      )
      setForm((sebelumnya) => ({ ...sebelumnya, ras: baru._id }))
      setRasBaruTerbuka(false)
      setRasBaru({ nama: '', asalDaerah: '' })
      setRasBaruErrors({})
      setInfoRas(`Ras "${baru.nama}" berhasil ditambahkan dan dipilih.`)
    } catch (err) {
      setRasBaruError(pesanError(err))
    } finally {
      setRasBaruProses(false)
    }
  }

  const enterRasBaru = (event) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    if (!rasBaruProses) simpanRasBaru()
  }

  const kirim = async (event) => {
    event.preventDefault()
    const hasil = validateTernak(form)
    setErrors(hasil)
    if (Object.keys(hasil).length > 0) return

    const payload = {
      kodeTernak: form.kodeTernak.trim(),
      nama: form.nama.trim(),
      beratKG: Number(form.beratKG),
      status: form.status,
      kandang: {
        kode: form.kandang.kode.trim(),
        lokasi: form.kandang.lokasi.trim(),
      },
      ras: form.ras,
    }

    setError('')
    setProses(true)
    try {
      if (id) {
        await ubahTernak(id, payload)
        navigate(`/ternak/${id}`)
      } else {
        const baru = await buatTernak(payload)
        navigate(`/ternak/${baru._id}`)
      }
    } catch (err) {
      setError(pesanError(err))
    } finally {
      setProses(false)
    }
  }

  if (loading) {
    return (
      <p className="state-box" role="status">
        Memuat data form...
      </p>
    )
  }

  if (muatError) {
    return (
      <section className="panel">
        <p className="alert alert-error" role="alert">
          {muatError}
        </p>
        <Link to="/ternak" className="btn btn-ghost">
          Kembali ke daftar
        </Link>
      </section>
    )
  }

  const judul = id ? 'Ubah Ternak' : 'Tambah Ternak'
  const tujuanBatal = id ? `/ternak/${id}` : '/ternak'

  return (
    <>
      <header className="page-head">
        <div>
          <h2>{judul}</h2>
          <p>
            {id
              ? 'Perbarui data ternak lalu simpan.'
              : 'Isi data ternak baru.'}
          </p>
        </div>
      </header>

      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}

      <form className="panel" onSubmit={kirim} noValidate>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="ternak-kodeTernak">Kode ternak</label>
            <input
              id="ternak-kodeTernak"
              name="kodeTernak"
              type="text"
              value={form.kodeTernak}
              onChange={ubah}
              aria-invalid={Boolean(errors.kodeTernak)}
              aria-describedby={
                errors.kodeTernak ? 'ternak-kodeTernak-error' : undefined
              }
              required
            />
            {errors.kodeTernak && (
              <p id="ternak-kodeTernak-error" className="field-error">
                {errors.kodeTernak}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="ternak-nama">Nama ternak</label>
            <input
              id="ternak-nama"
              name="nama"
              type="text"
              value={form.nama}
              onChange={ubah}
              aria-invalid={Boolean(errors.nama)}
              aria-describedby={
                errors.nama ? 'ternak-nama-error' : undefined
              }
              required
            />
            {errors.nama && (
              <p id="ternak-nama-error" className="field-error">
                {errors.nama}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="ternak-beratKG">Berat (kg)</label>
            <input
              id="ternak-beratKG"
              name="beratKG"
              type="number"
              min="1"
              step="0.1"
              value={form.beratKG}
              onChange={ubah}
              aria-invalid={Boolean(errors.beratKG)}
              aria-describedby={
                errors.beratKG ? 'ternak-beratKG-error' : undefined
              }
              required
            />
            {errors.beratKG && (
              <p id="ternak-beratKG-error" className="field-error">
                {errors.beratKG}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="ternak-status">Status</label>
            <select
              id="ternak-status"
              name="status"
              value={form.status}
              onChange={ubah}
              aria-invalid={Boolean(errors.status)}
              aria-describedby={
                errors.status ? 'ternak-status-error' : undefined
              }
            >
              <option value="sehat">Sehat</option>
              <option value="dirawat">Dirawat</option>
              <option value="sakit">Sakit</option>
              <option value="mati">Mati</option>
            </select>
            {errors.status && (
              <p id="ternak-status-error" className="field-error">
                {errors.status}
              </p>
            )}
          </div>

          <div className="field full">
            <label htmlFor="ternak-ras">Ras</label>
            <select
              id="ternak-ras"
              name="ras"
              value={form.ras}
              onChange={ubah}
              aria-invalid={Boolean(errors.ras)}
              aria-describedby={errors.ras ? 'ternak-ras-error' : undefined}
              required
            >
              <option value="">Pilih ras</option>
              {rasList.map((ras) => (
                <option key={ras._id} value={ras._id}>
                  {ras.nama} — {ras.asalDaerah}
                </option>
              ))}
              <option value={RAS_BARU}>Tambah ras</option>
            </select>
            {errors.ras && (
              <p id="ternak-ras-error" className="field-error">
                {errors.ras}
              </p>
            )}
            {infoRas && (
              <p className="field-info" role="status">
                {infoRas}
              </p>
            )}

            {rasBaruTerbuka && (
              <fieldset
                className="form-fieldset ras-baru"
                onKeyDown={enterRasBaru}
              >
                <legend>Ras baru</legend>
                <p className="field-hint">
                  Isi nama dan asal daerah ras baru, lalu simpan. Ras baru
                  langsung terpilih pada ternak ini.
                </p>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="ras-baru-nama">Nama ras</label>
                    <input
                      ref={inputRasNamaRef}
                      id="ras-baru-nama"
                      name="nama"
                      type="text"
                      value={rasBaru.nama}
                      onChange={ubahRasBaru}
                      aria-invalid={Boolean(rasBaruErrors.nama)}
                      aria-describedby={
                        rasBaruErrors.nama ? 'ras-baru-nama-error' : undefined
                      }
                      placeholder="Contoh: Sapi Limosin"
                      required
                    />
                    {rasBaruErrors.nama && (
                      <p id="ras-baru-nama-error" className="field-error">
                        {rasBaruErrors.nama}
                      </p>
                    )}
                  </div>

                  <div className="field">
                    <label htmlFor="ras-baru-asalDaerah">Asal daerah</label>
                    <input
                      id="ras-baru-asalDaerah"
                      name="asalDaerah"
                      type="text"
                      value={rasBaru.asalDaerah}
                      onChange={ubahRasBaru}
                      aria-invalid={Boolean(rasBaruErrors.asalDaerah)}
                      aria-describedby={
                        rasBaruErrors.asalDaerah
                          ? 'ras-baru-asalDaerah-error'
                          : undefined
                      }
                      placeholder="Contoh: Jawa Timur"
                      required
                    />
                    {rasBaruErrors.asalDaerah && (
                      <p
                        id="ras-baru-asalDaerah-error"
                        className="field-error"
                      >
                        {rasBaruErrors.asalDaerah}
                      </p>
                    )}
                  </div>
                </div>

                {rasBaruError && (
                  <p className="alert alert-error" role="alert">
                    {rasBaruError}
                  </p>
                )}

                <div className="ras-baru-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={simpanRasBaru}
                    disabled={rasBaruProses}
                  >
                    {rasBaruProses ? 'Menyimpan ras...' : 'Simpan ras'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={batalRasBaru}
                    disabled={rasBaruProses}
                  >
                    Batal
                  </button>
                </div>
              </fieldset>
            )}
          </div>
        </div>

        <fieldset className="form-fieldset">
          <legend>Kandang</legend>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="ternak-kandang-kode">Kode kandang</label>
              <input
                id="ternak-kandang-kode"
                name="kandang.kode"
                type="text"
                value={form.kandang.kode}
                onChange={ubah}
                aria-invalid={Boolean(errors['kandang.kode'])}
                aria-describedby={
                  errors['kandang.kode']
                    ? 'ternak-kandang-kode-error'
                    : undefined
                }
                required
              />
              {errors['kandang.kode'] && (
                <p id="ternak-kandang-kode-error" className="field-error">
                  {errors['kandang.kode']}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="ternak-kandang-lokasi">Lokasi kandang</label>
              <input
                id="ternak-kandang-lokasi"
                name="kandang.lokasi"
                type="text"
                value={form.kandang.lokasi}
                onChange={ubah}
                aria-invalid={Boolean(errors['kandang.lokasi'])}
                aria-describedby={
                  errors['kandang.lokasi']
                    ? 'ternak-kandang-lokasi-error'
                    : undefined
                }
                required
              />
              {errors['kandang.lokasi'] && (
                <p id="ternak-kandang-lokasi-error" className="field-error">
                  {errors['kandang.lokasi']}
                </p>
              )}
            </div>
          </div>
        </fieldset>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={proses}>
            {proses ? 'Menyimpan...' : 'Simpan'}
          </button>
          <Link to={tujuanBatal} className="btn btn-ghost">
            Batal
          </Link>
        </div>
      </form>
    </>
  )
}
