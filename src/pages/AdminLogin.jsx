import { AuthShell, LoginForm } from './AuthForms.jsx'
export default function AdminLogin() {
  return <AuthShell title="Administrator sign in" subtitle="Manage customers, employees, accounts and audit logs." roleLabel="ADMIN LOGIN" demo={{ email: 'admin@nova.bank', pw: 'Admin@123' }}><LoginForm role="admin" demo={{ email: 'admin@nova.bank', pw: 'Admin@123' }} redirectTo="/admin/dashboard" /></AuthShell>
}
