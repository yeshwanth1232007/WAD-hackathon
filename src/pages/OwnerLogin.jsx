import { AuthShell, LoginForm } from './AuthForms.jsx'
export default function OwnerLogin() {
  return <AuthShell title="Owner sign in" subtitle="Bank owner / super admin — the highest permission level." roleLabel="OWNER LOGIN" demo={{ email: 'owner@nova.bank', pw: 'Owner@123' }}><LoginForm role="owner" demo={{ email: 'owner@nova.bank', pw: 'Owner@123' }} redirectTo="/owner/dashboard" /></AuthShell>
}
