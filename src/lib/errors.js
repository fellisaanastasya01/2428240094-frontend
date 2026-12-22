const PESAN_STATUS = {
  502: 'Server backend tidak dapat dihubungi. Periksa target proxy atau pastikan backend aktif, lalu coba lagi.',
  503: 'Server sedang tidak tersedia. Coba beberapa saat lagi.',
  504: 'Server tidak merespons tepat waktu. Coba beberapa saat lagi.',
}

export function pesanError(error) {
  const data = error?.response?.data
  if (data?.message) return data.message
  if (error?.code === 'ECONNABORTED') {
    return 'Koneksi ke server melebihi batas waktu. Coba lagi.'
  }
  if (error?.request && !error?.response) return 'Gagal terhubung ke server.'
  const status = error?.response?.status
  if (status && PESAN_STATUS[status]) return PESAN_STATUS[status]
  if (status >= 500) {
    return `Server mengalami gangguan (${status}). Coba lagi nanti.`
  }
  return error?.message || 'Terjadi kesalahan.'
}
