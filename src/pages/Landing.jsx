import { Link } from 'react-router-dom'
import { Landmark, ShieldCheck, ArrowLeftRight, BarChart3, Sun, Moon, Users, Briefcase, Shield, Crown, CheckCircle2 } from 'lucide-react'
import { useTheme } from '../contexts/AppContext.jsx'

const DEMO = [
  { role: 'Customer', email: 'aarav@nova.bank', pw: 'Customer@123', to: '/customer/login', icon: Users, desc: 'Accounts, transfers, analytics' },
  { role: 'Employee', email: 'rohan.employee@nova.bank', pw: 'Employee@123', to: '/employee/login', icon: Briefcase, desc: 'Customer lookup & support' },
  { role: 'Administrator', email: 'admin@nova.bank', pw: 'Admin@123', to: '/admin/login', icon: Shield, desc: 'Customers, staff & audit logs' },
  { role: 'Owner', email: 'owner@nova.bank', pw: 'Owner@123', to: '/owner/login', icon: Crown, desc: 'Whole-bank oversight' },
]
export default function Landing() {
  const { theme, toggleTheme } = useTheme()
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      <header className="max-w-7xl mx-auto flex items-center gap-3 px-5 py-5">
        <span className="w-11 h-11 rounded-2xl flex items-center justify-center text-white" style={{ background: 'linear-gradient(135deg,#10b981,#0d9488)' }}><Landmark size={24} /></span>
        <span className="font-extrabold text-xl">NOVA BANK</span><span className="text-sm hidden sm:inline" style={{ color: 'var(--muted)' }}>Banking, Reimagined.</span>
        <span className="flex-1" />
        <button className="btn-ghost !py-2" onClick={toggleTheme} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        <Link to="/customer/login" className="btn-ghost !py-2">Sign in</Link>
        <Link to="/customer/signup" className="btn-primary !py-2">Open account</Link>
      </header>
      <main className="max-w-7xl mx-auto px-5 pb-16">
        <section className="grad-hero rounded-3xl p-8 md:p-14 text-white relative overflow-hidden">
          <div className="max-w-2xl relative z-10">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold tracking-wide">NEXT-GENERATION DIGITAL BANKING</span>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mt-4">Banking, <span className="grad-text">Reimagined.</span></h1>
            <p className="text-lg mt-4 text-slate-300">One centralised interface for your accounts, transactions and financial information — secure, fast and beautifully simple.</p>
            <div className="flex flex-wrap gap-3 mt-7">
              <Link to="/customer/signup" className="btn-primary">Open a free account</Link>
              <Link to="/customer/login" className="btn-ghost !bg-white/10 !text-white !border-white/20">Explore demo →</Link>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-7 text-sm text-slate-300">
              <span className="flex gap-2 items-center"><CheckCircle2 size={16} className="text-emerald-400" /> Role-based access</span>
              <span className="flex gap-2 items-center"><CheckCircle2 size={16} className="text-emerald-400" /> Atomic transfers</span>
              <span className="flex gap-2 items-center"><CheckCircle2 size={16} className="text-emerald-400" /> Row-level security</span>
            </div>
          </div>
          <div className="hidden md:block absolute right-10 top-10 glass !bg-white/10 !border-white/15 p-5 w-72 text-white">
            <p className="text-xs text-slate-300">TOTAL BALANCE</p><p className="text-3xl font-extrabold mt-1">₹2,84,500</p>
            <p className="text-xs mt-1 text-slate-300">Aarav Sharma · Savings NOVA1001001</p>
            <div className="mt-4 space-y-2 text-sm"><p className="flex justify-between"><span>Salary — TechNova</span><b className="text-emerald-400">+ ₹1,85,000</b></p><p className="flex justify-between"><span>Rent — HSR Layout</span><b className="text-rose-400">− ₹22,000</b></p><p className="flex justify-between"><span>SIP — Index Fund</span><b className="text-rose-400">− ₹10,000</b></p></div>
          </div>
        </section>
        <section className="grid md:grid-cols-3 gap-5 mt-8">
          {[{ i: ArrowLeftRight, t: 'Instant transfers', d: 'Send money to any NOVA account with atomic balance updates, idempotency protection and a reference ID for every transfer.' }, { i: BarChart3, t: 'Financial analytics', d: 'Monthly income vs expense charts and spending breakdowns, so you always know where your money goes.' }, { i: ShieldCheck, t: 'Secure by design', d: 'Role-based access, server-controlled roles, audit logs and suspicious-transaction flagging across all four roles.' }].map((f) => (
            <div key={f.t} className="glass card-hover p-6"><f.i size={26} className="text-emerald-500" /><h3 className="font-bold text-lg mt-3">{f.t}</h3><p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>{f.d}</p></div>
          ))}
        </section>
        <section className="mt-12">
          <h2 className="text-2xl font-extrabold">Choose your portal</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>Four separate logins, four dedicated dashboards. Demo credentials are pre-filled on each login page.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-5">
            {DEMO.map((d) => (
              <Link key={d.role} to={d.to} className="glass card-hover p-6 block">
                <d.icon size={26} className="text-emerald-500" /><h3 className="font-bold mt-3">{d.role}</h3><p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>{d.desc}</p>
                <p className="text-xs mt-4 font-mono break-all" style={{ color: 'var(--muted)' }}>{d.email}<br />{d.pw}</p>
                <span className="inline-block mt-3 text-sm font-semibold text-emerald-500">Sign in →</span>
              </Link>
            ))}
          </div>
        </section>
        <footer className="text-center text-xs mt-12" style={{ color: 'var(--muted)' }}>NOVA BANK · Simulated banking demo for a university hackathon (Team C3-16). No real money moves here. · <Link to="/customer/signup" className="underline">Create an account</Link></footer>
      </main>
    </div>
  )
}
