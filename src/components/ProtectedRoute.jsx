import { useContext } from 'react'
import { Navigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

// Protected route ke liye - sirf logged-in users access kar sakte hain
export const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useContext(AuthContext)

  // Agar loading ho raha hai toh wait karo
  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>
  }

  // Agar authenticated nahi hai toh login page pe bhej do
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Agar authenticated hai toh component show karo
  return children
}

// Public route ke liye - sirf non-logged-in users access kar sakte hain
export const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useContext(AuthContext)

  // Agar loading ho raha hai toh wait karo
  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>
  }

  // Agar already authenticated hai toh chat page pe bhej do
  if (isAuthenticated) {
    return <Navigate to="/chat" replace />
  }

  // Agar non-authenticated hai toh login/register page show karo
  return children
}
