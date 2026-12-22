import { createContext, useContext, useEffect, useState } from 'react'
import { ambilProfil, daftar, masuk, TOKEN_KEY } from '../api'

export { TOKEN_KEY }

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_KEY)),
  )

  useEffect(() => {
    let aktif = true
    const tanganiUnauthorized = () => {
      localStorage.removeItem(TOKEN_KEY)
      if (aktif) setUser(null)
    }
    window.addEventListener('paw2:unauthorized', tanganiUnauthorized)

    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      return () => {
        aktif = false
        window.removeEventListener('paw2:unauthorized', tanganiUnauthorized)
      }
    }

    ambilProfil()
      .then((profil) => {
        if (aktif) setUser(profil)
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        if (aktif) setUser(null)
      })
      .finally(() => {
        if (aktif) setLoading(false)
      })

    return () => {
      aktif = false
      window.removeEventListener('paw2:unauthorized', tanganiUnauthorized)
    }
  }, [])

  const login = async (email, password) => {
    const hasil = await masuk({ email, password })
    if (!hasil?.token || !hasil?.user) {
      throw new Error('Respons login dari server tidak valid.')
    }
    localStorage.setItem(TOKEN_KEY, hasil.token)
    setUser(hasil.user)
    return hasil.user
  }

  const register = (payload) => daftar(payload)

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider')
  }
  return context
}
