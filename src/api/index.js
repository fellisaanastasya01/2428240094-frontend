import axios from 'axios'

export const TOKEN_KEY = 'paw2_token'

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').trim()
const baseURL = rawBaseUrl.replace(/\/+$/, '') || '/api'

export const client = axios.create({
  baseURL,
  timeout: 20000,
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  const apiKey = import.meta.env.VITE_API_KEY
  if (apiKey) {
    config.headers['x-api-key'] = apiKey
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const message = error.response?.data?.message
    if (
      error.response?.status === 401 &&
      !url.includes('/auth/login') &&
      message !== 'API key tidak valid'
    ) {
      localStorage.removeItem(TOKEN_KEY)
      window.dispatchEvent(new Event('paw2:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export async function daftar(payload) {
  const response = await client.post('/auth/register', payload)
  return response.data.data
}

export async function masuk({ email, password }) {
  const response = await client.post('/auth/login', { email, password })
  return response.data.data
}

export async function ambilProfil() {
  const response = await client.get('/auth/me')
  return response.data.data
}

export async function ambilRas() {
  const response = await client.get('/ras')
  return response.data
}

export async function buatRas(payload) {
  const response = await client.post('/ras', payload)
  return response.data.data
}

export async function ambilTernak(params) {
  const response = await client.get('/ternak', { params })
  return response.data
}

export async function ambilTernakById(id) {
  const response = await client.get(`/ternak/${id}`)
  return response.data.data
}

export async function buatTernak(payload) {
  const response = await client.post('/ternak', payload)
  return response.data.data
}

export async function ubahTernak(id, payload) {
  const response = await client.put(`/ternak/${id}`, payload)
  return response.data.data
}

export async function hapusTernak(id) {
  const response = await client.delete(`/ternak/${id}`)
  return response.data
}
