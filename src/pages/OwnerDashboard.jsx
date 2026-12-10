import { useState } from 'react'
import Layout from '../components/Layout.jsx'
import StatCard from '../components/StatCard.jsx'
import { MonthlyChart } from '../components/Charts.jsx'
import { getDB, formatINR, monthlySummary, fmtDateTime } from '../lib/store.js'
import { useToast } from '../contexts/AppContext.jsx'
import { Users, Briefcase, Shield, Wallet, ArrowLeftRight, Settings, Crown } from 'lucide-react'

export default function OwnerDashboard() {
  const [db, setDb] = useState(() => getDB())
  const { notify } = useToast()
  const volume = db.transactions.reduce((s, t) => s + t.amount, 0)
  const totalDeposits = db.bank_accounts.reduce((s, a) => s + a.balance, 0)
  const refresh = () => setDb(getDB())
  const toggleAdmin = (email) => { notify(`Admin permissions for ${email} are owner-controlled. Use the admin management panel in Supabase for changes in production.`, 'info') }
  return (
    <Layout role="owner" title="Owner Dashboard — Whole-Bank Overview">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total customers" value={db.customers.length} sub="Registered customers" />
        <StatCard icon={Briefcase} label="Employees" value={db.employees.length} sub="Staff accounts" accent="#0d9488" />
        <StatCard icon={Shield} label="Administrators" value={db.administrators.length} sub="Admin accounts" accent="#38bdf8" />
        <StatCard icon={Wallet} label="Bank accounts" value={db.bank_accounts.length} sub={`Total deposits ${formatINR(totalDeposits)}`} accent="#f59e0b" />
      </div>
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <StatCard icon={ArrowLeftRight} label="Total transaction volume" value={formatINR(volume)} sub={`${db.transactions.length} transactions recorded`} accent="#8b5cf6" />
        <StatCard icon={Crown} label="Owner permission level" value="Super Admin" sub="Highest level — can manage administrators" accent="#10b981" />
      </div>
      <div className="grid lg:grid-cols-2 gap-5 mt-5">
        <div className="glass p-5"><h3 className="font-bold mb-3">Financial analytics — bank-wide income vs expense</h3><MonthlyChart data={monthlySummary('acc_aarav_sav')} /><p className="text-xs mt-2" style={{ color: 'var(--muted)' }}>Chart uses the primary demo account's 6-month history; in Supabase mode this aggregates all accounts.</p></div>
        <div className="glass p-5">
          <h3 className="font-bold mb-3">Administrator management</h3>
          {db.administrators.map((a) => (
            <div key={a.id} className="flex items-center justify-between py-3 border-t first:border-0" style={{ borderColor: 'var(--border)' }}>
              <span><b>{a.name}</b><span className="block text-sm" style={{ color: 'var(--muted)' }}>{a.email} · {a.status}</span></span>
              <button className="btn-ghost !py-1 !px-2 text-xs" onClick={() => toggleAdmin(a.email)}>Manage permissions</button>
            </div>
          ))}
          <h3 className="font-bold mt-6 mb-3">Employee oversight</h3>
          {db.employees.map((e) => <p key={e.id} className="text-sm py-2 border-t flex justify-between" style={{ borderColor: 'var(--border)' }}><span>{e.name} — {e.department}</span><span style={{ color: 'var(--muted)' }}>{e.status}</span></p>)}
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-5 mt-5">
        <div className="glass p-5"><h3 className="font-bold mb-3">System activity — audit logs</h3>
          {db.audit_logs.map((l) => <p key={l.id} className="text-sm py-2 border-t first:border-0" style={{ borderColor: 'var(--border)' }}><b>{l.action}</b> — {l.details}<span className="block" style={{ color: 'var(--muted)' }}>{l.actor} · {fmtDateTime(l.date)}</span></p>)}
        </div>
        <div className="glass p-5">
          <h3 className="font-bold mb-3 flex items-center gap-2"><Settings size={18} /> System configuration</h3>
          <div className="space-y-2 text-sm">
            <p className="flex justify-between"><span>Mode</span><b>Demo (localStorage) — Supabase not configured</b></p>
            <p className="flex justify-between"><span>Per-transfer limit</span><b>₹1,00,00,000</b></p>
            <p className="flex justify-between"><span>Idempotency</span><b>Enabled</b></p>
            <p className="flex justify-between"><span>Flagged transactions</span><b>{db.flagged_transactions.length}</b></p>
            <p className="flex justify-between"><span>Seeded at</span><b>{db.seededAt?.slice(0, 10)}</b></p>
          </div>
          <button className="btn-primary mt-4" onClick={() => { if (window.confirm('Reset the demo database to its original seed data? All demo changes will be lost.')) { localStorage.removeItem('nova_bank_db_v1'); refresh(); notify('Demo database reset to seed data.') } }}>Reset demo data</button>
          <p className="text-xs mt-3" style={{ color: 'var(--muted)' }}>Owner-only action. In production, configuration changes go through Supabase and are audit-logged.</p>
        </div>
      </div>
    </Layout>
  )
}
