import { useState } from 'react'
import Layout from '../components/Layout.jsx'
import StatCard from '../components/StatCard.jsx'
import TxTable from '../components/TxTable.jsx'
import { getDB, formatINR, setAccountStatus, createEmployee, fmtDateTime } from '../lib/store.js'
import { validateEmail, validatePassword } from '../lib/validation.js'
import { useAuth, useToast } from '../contexts/AppContext.jsx'
import { Users, Wallet, Briefcase, ArrowLeftRight, Flag, Download } from 'lucide-react'

export default function AdminDashboard() {
  const { session } = useAuth()
  const { notify } = useToast()
  const [db, setDb] = useState(() => getDB())
  const [empName, setEmpName] = useState(''); const [empEmail, setEmpEmail] = useState(''); const [empPw, setEmpPw] = useState(''); const [empDept, setEmpDept] = useState('Customer Support')
  const refresh = () => setDb(getDB())
  const volume = db.transactions.reduce((s, t) => s + t.amount, 0)
  const toggleAccount = (acc) => {
    const next = acc.status === 'active' ? 'frozen' : 'active'
    try { setAccountStatus(acc.accountNumber, next, session?.email); refresh(); notify(`Account ${acc.accountNumber} ${next === 'frozen' ? 'frozen' : 'activated'}.`) } catch (e) { notify(e.message, 'error') }
  }
  const addEmployee = (e) => {
    e.preventDefault()
    const err = validateEmail(empEmail) || validatePassword(empPw)
    if (err) { notify(err, 'error'); return }
    if (!empName.trim()) { notify('Enter the employee name.', 'error'); return }
    try { createEmployee({ name: empName, email: empEmail, password: empPw, department: empDept }, session?.email); setEmpName(''); setEmpEmail(''); setEmpPw(''); refresh(); notify('Employee account provisioned.') } catch (err2) { notify(err2.message, 'error') }
  }
  const downloadReport = () => {
    const rows = [['Metric', 'Value'], ['Total customers', db.customers.length], ['Total accounts', db.bank_accounts.length], ['Total employees', db.employees.length], ['Total transactions', db.transactions.length], ['Transaction volume (INR)', volume], ['Flagged transactions', db.flagged_transactions.length]]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'NOVA-admin-report.csv'; a.click(); URL.revokeObjectURL(url)
    notify('Administrative report downloaded (CSV).')
  }
  return (
    <Layout role="admin" title="Admin Dashboard">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total customers" value={db.customers.length} sub="Registered customers" />
        <StatCard icon={Wallet} label="Active accounts" value={db.bank_accounts.filter((a) => a.status === 'active').length} sub={`of ${db.bank_accounts.length} accounts`} accent="#0d9488" />
        <StatCard icon={Briefcase} label="Total employees" value={db.employees.length} sub="Staff accounts" accent="#38bdf8" />
        <StatCard icon={ArrowLeftRight} label="Total transactions" value={db.transactions.length} sub={`Volume ${formatINR(volume)}`} accent="#f59e0b" />
      </div>
      <div className="flex justify-end mt-5"><button className="btn-primary flex items-center gap-2" onClick={downloadReport}><Download size={16} /> Generate admin report</button></div>
      <div className="grid lg:grid-cols-2 gap-5 mt-4">
        <div className="glass p-5">
          <h3 className="font-bold mb-3">Customer management</h3>
          {db.customers.map((c) => {
            const accs = db.bank_accounts.filter((a) => a.customerId === c.id)
            return (
              <div key={c.id} className="py-3 border-t first:border-0" style={{ borderColor: 'var(--border)' }}>
                <p className="flex justify-between gap-2"><b>{c.name}</b><span className="text-xs font-bold">{c.status.toUpperCase()} · KYC {c.kycStatus}</span></p>
                <p className="text-sm" style={{ color: 'var(--muted)' }}>{c.email}</p>
                {accs.map((a) => (
                  <p key={a.id} className="text-sm flex justify-between items-center gap-2 py-1"><span>{a.accountNumber} — {a.type} — {formatINR(a.balance)} — <b>{a.status}</b></span><button className="btn-ghost !py-1 !px-2 text-xs" onClick={() => toggleAccount(a)}>{a.status === 'active' ? 'Freeze' : 'Activate'}</button></p>
                ))}
              </div>
            )
          })}
        </div>
        <div className="space-y-5">
          <div className="glass p-5">
            <h3 className="font-bold mb-3">Employee management — provision accounts</h3>
            <form onSubmit={addEmployee}>
              <label className="label">Employee name</label><input className="input mb-2" value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="Meera Shah" required />
              <label className="label">Work email</label><input className="input mb-2" type="email" value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} placeholder="meera.employee@nova.bank" required />
              <label className="label">Temporary password</label><input className="input mb-2" type="password" value={empPw} onChange={(e) => setEmpPw(e.target.value)} placeholder="Employee@123" required />
              <label className="label">Department</label><select className="input mb-3" value={empDept} onChange={(e) => setEmpDept(e.target.value)}><option>Customer Support</option><option>Operations</option><option>Compliance</option><option>Loans</option></select>
              <button className="btn-primary w-full" type="submit">Create employee account</button>
            </form>
            <div className="mt-4">{db.employees.map((e) => <p key={e.id} className="text-sm py-1 border-t flex justify-between" style={{ borderColor: 'var(--border)' }}><span>{e.name} — {e.department}</span><span style={{ color: 'var(--muted)' }}>{e.email}</span></p>)}</div>
          </div>
          <div className="glass p-5">
            <h3 className="font-bold mb-3 flex items-center gap-2"><Flag size={18} /> Suspicious transaction flags</h3>
            {db.flagged_transactions.length === 0 ? <p className="text-sm" style={{ color: 'var(--muted)' }}>No flags.</p> : db.flagged_transactions.map((f) => <p key={f.id} className="text-sm py-2 border-t first:border-0" style={{ borderColor: 'var(--border)' }}><b>{f.transactionRef}</b> — {formatINR(f.amount)}<span className="block" style={{ color: 'var(--muted)' }}>{f.reason} · by {f.flaggedBy} · {f.status}</span></p>)}
          </div>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-5 mt-5">
        <div className="glass p-5"><h3 className="font-bold mb-3">Transaction monitoring</h3><TxTable transactions={db.transactions.slice(0, 25)} /></div>
        <div className="glass p-5"><h3 className="font-bold mb-3">Audit logs</h3>
          {db.audit_logs.slice(0, 12).map((l) => <p key={l.id} className="text-sm py-2 border-t first:border-0" style={{ borderColor: 'var(--border)' }}><b>{l.action}</b> — {l.details}<span className="block" style={{ color: 'var(--muted)' }}>{l.actor} · {fmtDateTime(l.date)}</span></p>)}
        </div>
      </div>
    </Layout>
  )
}
