export function pesanError(error) {
  const data = error?.response?.data
  if (data?.message) return data.message
  if (error?.code === 'ECONNABORTED') {
    return 'Koneksi ke server melebihi batas waktu. Coba lagi.'
  }
  if (error?.request && !error?.response) return 'Gagal terhubung ke server.'
  return error?.message || 'Terjadi kesalahan.'
}
