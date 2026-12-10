import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { AppProvider, useAuth } from './contexts/AppContext.jsx'
import Toast from './components/Toast.jsx'
import Landing from './pages/Landing.jsx'
import CustomerLogin from './pages/CustomerLogin.jsx'
import CustomerSignup from './pages/CustomerSignup.jsx'
import EmployeeLogin from './pages/EmployeeLogin.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import OwnerLogin from './pages/OwnerLogin.jsx'
import CustomerDashboard from './pages/CustomerDashboard.jsx'
import EmployeeDashboard from './pages/EmployeeDashboard.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import OwnerDashboard from './pages/OwnerDashboard.jsx'

// Role is read from the session stored by src/lib/store.js, which is set only
// after a successful login against the server-controlled profiles table.
// The frontend never trusts a role supplied by the user or URL.
const LOGIN_FOR = { customer: '/customer/login', employee: '/employee/login', admin: '/admin/login', owner: '/owner/login' }
function ProtectedRoute({ role, children }) {
  const { session } = useAuth()
  const location = useLocation()
  if (!session) return <Navigate to={LOGIN_FOR[role]} replace state={{ from: location.pathname }} />
  if (session.role !== role) return <Navigate to={LOGIN_FOR[session.role] || '/'} replace />
  return children
}
function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 text-center" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      <div><p className="text-6xl font-extrabold grad-text">404</p><h1 className="text-2xl font-bold mt-2">Page not found</h1><p className="mt-2" style={{ color: 'var(--muted)' }}>This page does not exist in NOVA BANK.</p><Link to="/" className="btn-primary inline-block mt-5">Back to home</Link></div>
    </div>
  )
}
export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/customer/login" element={<CustomerLogin />} />
        <Route path="/customer/signup" element={<CustomerSignup />} />
        <Route path="/customer/dashboard" element={<ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>} />
        <Route path="/employee/login" element={<EmployeeLogin />} />
        <Route path="/employee/dashboard" element={<ProtectedRoute role="employee"><EmployeeDashboard /></ProtectedRoute>} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/owner/login" element={<OwnerLogin />} />
        <Route path="/owner/dashboard" element={<ProtectedRoute role="owner"><OwnerDashboard /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toast />
    </AppProvider>
  )
}
