const POLA_EMAIL = /^\S+@\S+\.\S+$/
const POLA_KODE_POS = /^\d{5}$/
const STATUS_TERNAK = ['sehat', 'dirawat', 'sakit', 'mati']

export const RAS_BARU = '__ras_baru__'

const teks = (nilai) => String(nilai ?? '').trim()

export function validateLogin(data = {}) {
  const errors = {}
  const email = teks(data.email)
  const password = data.password ?? ''

  if (!email) {
    errors.email = 'Email wajib diisi.'
  } else if (!POLA_EMAIL.test(email)) {
    errors.email = 'Format email tidak valid.'
  }

  if (!password) {
    errors.password = 'Password wajib diisi.'
  }

  return errors
}

export function validateRegister(data = {}) {
  const errors = {}
  const nama = teks(data.nama)
  const email = teks(data.email)
  const password = data.password ?? ''
  const konfirmasi = data.konfirmasi ?? ''
  const jalan = teks(data.alamat?.jalan)
  const kota = teks(data.alamat?.kota)
  const kodePos = teks(data.alamat?.kodePos)

  if (!nama) {
    errors.nama = 'Nama wajib diisi.'
  } else if (nama.length < 3) {
    errors.nama = 'Nama minimal 3 karakter.'
  }

  if (!email) {
    errors.email = 'Email wajib diisi.'
  } else if (!POLA_EMAIL.test(email)) {
    errors.email = 'Format email tidak valid.'
  }

  if (!password) {
    errors.password = 'Password wajib diisi.'
  } else if (password.length < 6) {
    errors.password = 'Password minimal 6 karakter.'
  }

  if (!konfirmasi) {
    errors.konfirmasi = 'Konfirmasi password wajib diisi.'
  } else if (konfirmasi !== password) {
    errors.konfirmasi = 'Konfirmasi password tidak sama'
  }

  if (!jalan) {
    errors['alamat.jalan'] = 'Alamat jalan wajib diisi.'
  }
  if (!kota) {
    errors['alamat.kota'] = 'Alamat kota wajib diisi.'
  }
  if (!kodePos) {
    errors['alamat.kodePos'] = 'Alamat kode pos wajib diisi.'
  } else if (!POLA_KODE_POS.test(kodePos)) {
    errors['alamat.kodePos'] = 'Kode pos harus 5 digit angka.'
  }

  return errors
}

export function validateTernak(data = {}) {
  const errors = {}
  const kodeTernak = teks(data.kodeTernak)
  const nama = teks(data.nama)
  const beratMentah = data.beratKG
  const berat = Number(beratMentah)
  const beratKosong =
    beratMentah === null ||
    beratMentah === undefined ||
    String(beratMentah).trim() === ''
  const kodeKandang = teks(data.kandang?.kode)
  const lokasiKandang = teks(data.kandang?.lokasi)
  const ras = teks(data.ras)

  if (!kodeTernak) {
    errors.kodeTernak = 'Kode ternak wajib diisi.'
  }

  if (!nama) {
    errors.nama = 'Nama ternak wajib diisi.'
  } else if (nama.length < 3) {
    errors.nama = 'Nama ternak minimal 3 karakter.'
  }

  if (beratKosong) {
    errors.beratKG = 'Berat ternak wajib diisi.'
  } else if (!Number.isFinite(berat) || berat < 1) {
    errors.beratKG = 'Berat ternak harus berupa angka minimal 1 kg.'
  }

  if (!STATUS_TERNAK.includes(data.status)) {
    errors.status = 'Status ternak harus sehat, dirawat, sakit, atau mati.'
  }

  if (!kodeKandang) {
    errors['kandang.kode'] = 'Kode kandang wajib diisi.'
  }
  if (!lokasiKandang) {
    errors['kandang.lokasi'] = 'Lokasi kandang wajib diisi.'
  }

  if (!ras) {
    errors.ras = 'Ras wajib dipilih.'
  } else if (ras === RAS_BARU) {
    errors.ras = 'Selesaikan penambahan ras baru atau pilih ras yang sudah ada.'
  }

  return errors
}

export function validateRasBaru(data = {}) {
  const errors = {}
  const nama = teks(data.nama)
  const asalDaerah = teks(data.asalDaerah)

  if (!nama) {
    errors.nama = 'Nama ras wajib diisi.'
  }
  if (!asalDaerah) {
    errors.asalDaerah = 'Asal daerah wajib diisi.'
  }

  return errors
}
