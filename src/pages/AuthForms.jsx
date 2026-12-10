import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Landmark, Sun, Moon, Eye, EyeOff } from 'lucide-react'
import { login, signupCustomer } from '../lib/store.js'
import { validateEmail, validatePassword, validateName } from '../lib/validation.js'
import { useAuth, useTheme, useToast } from '../contexts/AppContext.jsx'

export function AuthShell({ title, subtitle, roleLabel, children, demo }) {
  const { theme, toggleTheme } = useTheme()
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      <div className="glass w-full max-w-md p-7">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2"><span className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: 'linear-gradient(135deg,#10b981,#0d9488)' }}><Landmark size={20} /></span><span className="font-extrabold">NOVA BANK</span></Link>
          <button className="btn-ghost !py-1.5 !px-2.5" onClick={toggleTheme} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button>
        </div>
        <span className="inline-block mt-5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-bold">{roleLabel}</span>
        <h1 className="text-2xl font-extrabold mt-2">{title}</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>{subtitle}</p>
        {demo ? <div className="mt-4 p-3 rounded-xl text-xs" style={{ background: 'var(--surface2)' }}><b>Demo account:</b> {demo.email} · {demo.pw}<br /><span style={{ color: 'var(--muted)' }}>Tap “Fill demo credentials” on the form.</span></div> : null}
        <div className="mt-5">{children}</div>
      </div>
    </div>
  )
}

export function PasswordInput({ value, onChange, label = 'Password', placeholder = '••••••••' }) {
  const [show, setShow] = useState(false)
  return (
    <div className="mb-3">
      <label className="label">{label}</label>
      <div className="relative">
        <input className="input !pr-11" type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required autoComplete="current-password" />
        <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </div>
    </div>
  )
}

export function LoginForm({ role, demo, redirectTo }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { setSession } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const submit = (e) => {
    e.preventDefault(); setError('')
    const emErr = validateEmail(email); if (emErr) { setError(emErr); return }
    if (!password) { setError('Password is required.'); return }
    setBusy(true)
    try {
      const { user, session } = login(email, password, role)
      setSession(session); notify(`Welcome back, ${user.name}.`); navigate(redirectTo)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return (
    <form onSubmit={submit}>
      <label className="label">Email address</label>
      <input className="input mb-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@nova.bank" required autoComplete="email" />
      <PasswordInput value={password} onChange={setPassword} />
      {error && <p role="alert" className="text-rose-500 text-sm mb-3">{error}</p>}
      <button className="btn-primary w-full" disabled={busy} type="submit">{busy ? 'Signing in…' : 'Sign in'}</button>
      <button type="button" className="btn-ghost w-full mt-2" onClick={() => { setEmail(demo.email); setPassword(demo.pw); setError('') }}>Fill demo credentials</button>
      {role === 'customer' ? <p className="text-sm text-center mt-4" style={{ color: 'var(--muted)' }}>New to NOVA? <Link to="/customer/signup" className="text-emerald-500 font-semibold">Create an account</Link></p> : <p className="text-sm text-center mt-4" style={{ color: 'var(--muted)' }}>Staff accounts are provisioned by an administrator. <Link to="/" className="text-emerald-500 font-semibold">Back home</Link></p>}
    </form>
  )
}

export function SignupForm() {
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [phone, setPhone] = useState(''); const [password, setPassword] = useState('')
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false)
  const { setSession } = useAuth(); const { notify } = useToast(); const navigate = useNavigate()
  const submit = (e) => {
    e.preventDefault(); setError('')
    const err = validateName(name) || validateEmail(email) || validatePassword(password)
    if (err) { setError(err); return }
    setBusy(true)
    try {
      const { user, account, session } = signupCustomer({ name, email, phone, password })
      setSession(session); notify(`Welcome to NOVA BANK, ${user.name}! Account ${account.accountNumber} opened with ₹10,000.`); navigate('/customer/dashboard')
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return (
    <form onSubmit={submit}>
      <label className="label">Full name</label><input className="input mb-3" value={name} onChange={(e) => setName(e.target.value)} placeholder="Aarav Sharma" required />
      <label className="label">Email address</label><input className="input mb-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
      <label className="label">Phone (optional)</label><input className="input mb-3" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
      <PasswordInput value={password} onChange={setPassword} label="Create password" placeholder="Min 8 chars, upper + lower + number" />
      <p className="text-xs mb-3" style={{ color: 'var(--muted)' }}>Password needs 8+ characters with an uppercase letter, a lowercase letter and a number.</p>
      {error && <p role="alert" className="text-rose-500 text-sm mb-3">{error}</p>}
      <button className="btn-primary w-full" disabled={busy} type="submit">{busy ? 'Creating account…' : 'Create account'}</button>
      <p className="text-sm text-center mt-4" style={{ color: 'var(--muted)' }}>Already have an account? <Link to="/customer/login" className="text-emerald-500 font-semibold">Sign in</Link></p>
    </form>
  )
}
