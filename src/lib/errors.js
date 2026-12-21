export function pesanError(error) {
  const data = error?.response?.data
  if (data?.message) return data.message
  if (error?.request && !error?.response) return 'Gagal terhubung ke server.'
  return error?.message || 'Terjadi kesalahan.'
}
