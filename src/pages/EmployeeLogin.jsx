import { AuthShell, LoginForm } from './AuthForms.jsx'
export default function EmployeeLogin() {
  return <AuthShell title="Employee sign in" subtitle="Access the staff portal to help customers and monitor transactions." roleLabel="EMPLOYEE LOGIN" demo={{ email: 'rohan.employee@nova.bank', pw: 'Employee@123' }}><LoginForm role="employee" demo={{ email: 'rohan.employee@nova.bank', pw: 'Employee@123' }} redirectTo="/employee/dashboard" /></AuthShell>
}
