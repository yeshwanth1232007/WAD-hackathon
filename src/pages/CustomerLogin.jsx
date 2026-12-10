import { AuthShell, LoginForm } from './AuthForms.jsx'
export default function CustomerLogin() {
  return <AuthShell title="Welcome back" subtitle="Sign in to your NOVA BANK customer account." roleLabel="CUSTOMER LOGIN" demo={{ email: 'aarav@nova.bank', pw: 'Customer@123' }}><LoginForm role="customer" demo={{ email: 'aarav@nova.bank', pw: 'Customer@123' }} redirectTo="/customer/dashboard" /></AuthShell>
}
