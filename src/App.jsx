import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import ProtectedRoute from './auth/ProtectedRoute'
import AppLayout from './components/AppLayout'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'
import TernakDetailPage from './pages/TernakDetailPage'
import TernakFormPage from './pages/TernakFormPage'
import TernakListPage from './pages/TernakListPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/ternak" replace />} />
              <Route path="/ternak" element={<TernakListPage />} />
              <Route path="/ternak/baru" element={<TernakFormPage />} />
              <Route path="/ternak/:id" element={<TernakDetailPage />} />
              <Route path="/ternak/:id/ubah" element={<TernakFormPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
