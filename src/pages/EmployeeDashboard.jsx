import { useMemo, useState } from 'react'
import Layout from '../components/Layout.jsx'
import StatCard from '../components/StatCard.jsx'
import TxTable from '../components/TxTable.jsx'
import { getDB, formatINR, flagTransaction } from '../lib/store.js'
import { useAuth, useToast } from '../contexts/AppContext.jsx'
import { Users, Search, Flag, LifeBuoy, ArrowLeftRight } from 'lucide-react'

export default function EmployeeDashboard() {
  const { session } = useAuth()
  const { notify } = useToast()
  const [db, setDb] = useState(() => getDB())
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState(null)
  const [flagReason, setFlagReason] = useState('Unusually large transfer to a new counterparty')
  const refresh = () => setDb(getDB())
  const customers = useMemo(() => db.customers.filter((c) => `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q.toLowerCase())), [db, q])
  const allTx = db.transactions
  const flagged = db.flagged_transactions
  const open = db.customer_support.filter((s) => s.status === 'open')
  const selectCustomer = (c) => {
    setSelected(c)
    notify(`Loaded profile for ${c.name}.`, 'info')
  }
  const flag = (tx) => {
    try { flagTransaction(tx.reference, flagReason, session?.email); refresh(); notify(`Transaction ${tx.reference} flagged for admin review.`) } catch (e) { notify(e.message, 'error') }
  }
  const resolveTicket = (id) => {
    const d = getDB(); const t = d.customer_support.find((s) => s.id === id); if (t) { t.status = 'resolved'; localStorage.setItem('nova_bank_db_v1', JSON.stringify(d)); refresh(); notify('Support ticket marked resolved.') }
  }
  return (
    <Layout role="employee" title={`Employee Dashboard — ${session?.name || ''}`}>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Customers" value={db.customers.length} sub="Registered customers" />
        <StatCard icon={ArrowLeftRight} label="Transactions monitored" value={allTx.length} sub="Across all accounts" accent="#0d9488" />
        <StatCard icon={Flag} label="Flagged transactions" value={flagged.length} sub="Awaiting admin review" accent="#f59e0b" />
        <StatCard icon={LifeBuoy} label="Open support tickets" value={open.length} sub="Customer assistance" accent="#38bdf8" />
      </div>
      <div className="grid lg:grid-cols-2 gap-5 mt-5">
        <div className="glass p-5">
          <h3 className="font-bold mb-3 flex items-center gap-2"><Search size={18} /> Customer lookup</h3>
          <input className="input mb-3" placeholder="Search by name, email or phone…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" />
          {customers.length === 0 ? <p className="text-sm" style={{ color: 'var(--muted)' }}>No customers match that search.</p> : customers.map((c) => {
            const accs = db.bank_accounts.filter((a) => a.customerId === c.id)
            return (
              <button key={c.id} onClick={() => selectCustomer(c)} className="w-full text-left py-3 border-t first:border-0" style={{ borderColor: 'var(--border)' }}>
                <b>{c.name}</b><span className="block text-sm" style={{ color: 'var(--muted)' }}>{c.email} · {c.phone}</span>
                <span className="block text-sm">Accounts: {accs.map((a) => `${a.accountNumber} (${formatINR(a.balance)}, ${a.status})`).join(' · ')}</span>
              </button>
            )
          })}
          {selected && (
            <div className="mt-3 p-4 rounded-xl text-sm" style={{ background: 'var(--surface2)' }}>
              <b>Selected: {selected.name}</b>
              <p>KYC: {selected.kycStatus} · Status: {selected.status}</p>
              <p>Accounts: {db.bank_accounts.filter((a) => a.customerId === selected.id).map((a) => `${a.accountNumber} — ${a.type} — ${formatINR(a.balance)} — ${a.status}`).join(' | ')}</p>
            </div>
          )}
        </div>
        <div className="glass p-5">
          <h3 className="font-bold mb-3">Customer assistance records</h3>
          {db.customer_support.map((s) => {
            const c = db.customers.find((x) => x.id === s.customerId)
            return (
              <div key={s.id} className="py-3 border-t first:border-0" style={{ borderColor: 'var(--border)' }}>
                <p className="flex justify-between"><b className="text-sm">{s.subject}</b><span className={`text-xs font-bold ${s.status === 'open' ? 'text-amber-500' : 'text-emerald-500'}`}>{s.status.toUpperCase()}</span></p>
                <p className="text-sm" style={{ color: 'var(--muted)' }}>{c?.name} · {s.note} · {s.date.slice(0, 10)}</p>
                {s.status === 'open' && <button className="btn-ghost !py-1 !px-2 text-xs mt-2" onClick={() => resolveTicket(s.id)}>Mark resolved</button>}
              </div>
            )
          })}
        </div>
      </div>
      <div className="glass p-5 mt-5">
        <h3 className="font-bold mb-1">Transaction monitoring</h3>
        <p className="text-sm mb-3" style={{ color: 'var(--muted)' }}>Search transactions and flag anything suspicious for administrative review.</p>
        <label className="label">Flag reason</label>
        <input className="input mb-3 max-w-md" value={flagReason} onChange={(e) => setFlagReason(e.target.value)} />
        <TxTable transactions={allTx.slice(0, 40)} onFlag={flag} showFlag />
      </div>
      <div className="glass p-5 mt-5">
        <h3 className="font-bold mb-3">Flagged transactions</h3>
        {flagged.length === 0 ? <p className="text-sm" style={{ color: 'var(--muted)' }}>Nothing flagged.</p> : flagged.map((f) => (
          <p key={f.id} className="text-sm py-2 border-t first:border-0 flex justify-between gap-3" style={{ borderColor: 'var(--border)' }}><span><b>{f.transactionRef}</b> — {formatINR(f.amount)} · {f.reason}</span><span className="text-amber-500 font-semibold">{f.status}</span></p>
        ))}
      </div>
    </Layout>
  )
}
