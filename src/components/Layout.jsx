import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Landmark, Sun, Moon, LogOut, LayoutDashboard, ArrowLeftRight, Users, ShieldAlert, Settings, Bell, Search, User, FileText, BarChart3 } from 'lucide-react'
import { useAuth, useTheme, useToast } from '../contexts/AppContext.jsx'

export const NAV = {
  customer: [
    { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/customer/dashboard?tab=transactions', label: 'Transactions', icon: ArrowLeftRight },
    { to: '/customer/dashboard?tab=beneficiaries', label: 'Beneficiaries', icon: Users },
    { to: '/customer/dashboard?tab=profile', label: 'Profile', icon: User },
  ],
  employee: [{ to: '/employee/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  admin: [{ to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  owner: [{ to: '/owner/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
}

export default function Layout({ role, title, children }) {
  const { session, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { notify } = useToast()
  const navigate = useNavigate()
  const items = NAV[role] || []
  const home = role === 'customer' ? '/customer/dashboard' : role === 'employee' ? '/employee/dashboard' : role === 'admin' ? '/admin/dashboard' : '/owner/dashboard'
  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      <aside className="hidden md:flex w-64 flex-col p-5 gap-2 sticky top-0 h-screen" style={{ background: 'var(--surface)', borderRight: '1px solid var(--border)' }}>
        <Link to="/" className="flex items-center gap-2 px-2 py-3">
          <span className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: 'linear-gradient(135deg,#10b981,#0d9488)' }}><Landmark size={22} /></span>
          <span><span className="block font-extrabold text-lg leading-none">NOVA BANK</span><span className="text-xs" style={{ color: 'var(--muted)' }}>Banking, Reimagined.</span></span>
        </Link>
        <p className="text-xs font-bold uppercase tracking-wider px-3 pt-4" style={{ color: 'var(--muted)' }}>{role} Portal</p>
        {items.map((it) => (
          <NavLink key={it.to} to={it.to} className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium ${isActive ? 'text-white' : ''}`} style={({ isActive }) => isActive ? { background: 'linear-gradient(135deg,#10b981,#0d9488)' } : { color: 'var(--text)' }}>
            <it.icon size={18} /> {it.label}
          </NavLink>
        ))}
        <div className="mt-auto glass p-4">
          <p className="font-semibold text-sm">{session?.name}</p>
          <p className="text-xs truncate" style={{ color: 'var(--muted)' }}>{session?.email}</p>
          <p className="text-xs mt-1 inline-block px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-semibold capitalize">{session?.role}</p>
        </div>
        <button className="btn-ghost flex items-center gap-2 justify-center" onClick={() => { logout(); notify('Logged out successfully.'); navigate('/') }}><LogOut size={16} /> Logout</button>
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="flex items-center gap-3 px-4 md:px-8 py-4 sticky top-0 z-20" style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
          <Link to={home} className="md:hidden flex items-center gap-2 font-extrabold"><Landmark size={20} className="text-emerald-500" /> NOVA</Link>
          <h1 className="text-lg md:text-xl font-bold flex-1 truncate">{title}</h1>
          <button className="btn-ghost !py-2 !px-3" title="Notifications" onClick={() => notify('Notifications: check the bell panel on your dashboard.', 'info')}><Bell size={18} /></button>
          <button className="btn-ghost !py-2 !px-3 flex items-center gap-2" onClick={toggleTheme} title="Toggle light / dark mode">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}<span className="hidden sm:inline text-sm">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          <button className="md:hidden btn-ghost !py-2 !px-3" onClick={() => { logout(); navigate('/') }}><LogOut size={18} /></button>
        </header>
        <main className="p-4 md:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  )
}
export { Search, ShieldAlert, Settings, FileText, BarChart3 }
