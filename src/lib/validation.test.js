import test from 'node:test'
import assert from 'node:assert/strict'
import { validateLogin, validateRegister, validateRasBaru, validateTernak } from './validation.js'

const registerValid = {
  nama: 'Fellisa Anastasya',
  email: 'fellisa@example.com',
  password: 'rahasia123',
  konfirmasi: 'rahasia123',
  alamat: {
    jalan: 'Jl. Sudirman No. 1',
    kota: 'Palembang',
    kodePos: '30111',
  },
}

const ternakValid = {
  kodeTernak: 'TRN-001',
  nama: 'Sapi Limosin',
  beratKG: 450,
  status: 'sehat',
  kandang: {
    kode: 'K-01',
    lokasi: 'Blok A',
  },
  ras: 'id-ras',
}

test('validateLogin: input valid lolos', () => {
  assert.deepEqual(
    validateLogin({ email: 'admin@peternakan.test', password: 'admin123' }),
    {},
  )
})

test('validateLogin: email salah dan password kosong ditolak', () => {
  const errors = validateLogin({ email: 'bukan-email', password: '' })
  assert.ok(errors.email)
  assert.ok(errors.password)
})

test('validateRegister: input valid lolos', () => {
  assert.deepEqual(validateRegister(registerValid), {})
})

test('validateRegister: alamat.kota kosong ditandai', () => {
  const errors = validateRegister({
    ...registerValid,
    alamat: { ...registerValid.alamat, kota: '  ' },
  })
  assert.ok(errors['alamat.kota'])
})

test('validateRegister: konfirmasi password tidak sama ditandai', () => {
  const errors = validateRegister({
    ...registerValid,
    konfirmasi: 'berbeda123',
  })
  assert.equal(errors.konfirmasi, 'Konfirmasi password tidak sama')
})

test('validateRegister: kode pos harus 5 digit angka', () => {
  const errors = validateRegister({
    ...registerValid,
    alamat: { ...registerValid.alamat, kodePos: '3011a' },
  })
  assert.ok(errors['alamat.kodePos'])
})

test('validateTernak: input valid lolos', () => {
  assert.deepEqual(validateTernak(ternakValid), {})
})

test('validateTernak: beratKG 0 ditolak', () => {
  const errors = validateTernak({ ...ternakValid, beratKG: 0 })
  assert.ok(errors.beratKG)
})

test('validateTernak: kandang.lokasi kosong ditandai', () => {
  const errors = validateTernak({
    ...ternakValid,
    kandang: { ...ternakValid.kandang, lokasi: '' },
  })
  assert.ok(errors['kandang.lokasi'])
})

test('validateTernak: status mati diterima', () => {
  assert.deepEqual(validateTernak({ ...ternakValid, status: 'mati' }), {})
})

test('validateTernak: status di luar daftar ditolak', () => {
  const errors = validateTernak({ ...ternakValid, status: 'hilang' })
  assert.ok(errors.status)
})

test('validateTernak: ras belum selesai ditambahkan ditandai', () => {
  const errors = validateTernak({ ...ternakValid, ras: '__ras_baru__' })
  assert.ok(errors.ras)
})

test('validateRasBaru: nama dan asal daerah wajib diisi', () => {
  const kosong = validateRasBaru({ nama: '  ', asalDaerah: '' })
  assert.ok(kosong.nama)
  assert.ok(kosong.asalDaerah)

  assert.deepEqual(
    validateRasBaru({ nama: 'Sapi Limosin', asalDaerah: 'Jawa Timur' }),
    {},
  )
})
