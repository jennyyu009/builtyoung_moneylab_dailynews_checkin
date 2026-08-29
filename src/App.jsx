import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import { AdminDashboard } from './components/admin/AdminDashboard'
import { AdminLoginPage } from './components/admin/AdminLoginPage'
import { StudentCheckinPage } from './components/student/StudentCheckinPage'
import { supabase } from './lib/supabase'

function ProtectedAdminRoute({ children }) {
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let mounted = true

    const checkSession = async () => {
      if (!supabase) {
        if (mounted) setStatus('unauthenticated')
        return
      }

      const { data: { session } } = await supabase.auth.getSession()
      if (mounted) setStatus(session ? 'authenticated' : 'unauthenticated')
    }

    checkSession()

    const { data: { subscription } } = supabase
      ? supabase.auth.onAuthStateChange((_event, session) => {
          if (mounted) setStatus(session ? 'authenticated' : 'unauthenticated')
        })
      : { data: { subscription: null } }

    return () => {
      mounted = false
      subscription?.unsubscribe?.()
    }
  }, [])

  if (status === 'loading') {
    return <div className="admin-loading">Checking access...</div>
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/admin" replace />
  }

  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StudentCheckinPage />} />
        <Route path="/admin" element={<AdminLoginPage />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
