import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { Toaster } from 'react-hot-toast'
import LandingPage from '@/pages/LandingPage'
import Dashboard from '@/pages/Dashboard'
import SignUpPage from '@/pages/SignUpPage'
import AuthCallback from '@/pages/AuthCallback'
import OAuthCallback from '@/pages/OAuthCallback'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
      <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <SignUpPage />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/auth/oauth-callback" element={<OAuthCallback />} />
      <Route 
        path="/dashboard" 
        element={user ? <Dashboard /> : <Navigate to="/" />} 
      />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <AppRoutes />
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1e293b',
                color: '#fff',
                border: '1px solid #334155'
              },
              success: {
                iconTheme: {
                  primary: '#22c55e',
                  secondary: '#fff'
                }
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff'
                }
              }
            }}
          />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App