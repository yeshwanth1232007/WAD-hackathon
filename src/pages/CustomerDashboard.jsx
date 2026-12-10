import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Wallet, ArrowDownLeft, ArrowUpLeft, Send, Plus, Download, Bell, User, CreditCard, Eye, EyeOff } from 'lucide-react'
import Layout from '../components/Layout.jsx'
import StatCard from '../components/StatCard.jsx'
import TxTable from '../components/TxTable.jsx'
import TransferModal from '../components/TransferModal.jsx'
import { MonthlyChart, CategoryPie } from '../components/Charts.jsx'
import { getDB, getCustomerByProfile, getAccountsForCustomer, getTransactionsForAccount, monthlySummary, categoryBreakdown, formatINR, addBeneficiary, markNotificationRead } from '../lib/store.js'
import { useAuth, useToast } from '../contexts/AppContext.jsx'

export default function CustomerDashboard() {
  const { session } = useAuth()
  const { notify } = useToast()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'overview'
  const [db, setDb] = useState(() => getDB())
  const customer = getCustomerByProfile(session?.userId)
  const accounts = customer ? getAccountsForCustomer(customer.id) : []
  const [accId, setAccId] = useState(accounts[0]?.id || '')
  const account = accounts.find((a) => a.id === accId) || accounts[0]
  const [showBal, setShowBal] = useState(true)
  const [transferOpen, setTransferOpen] = useState(false)
  const [benName, setBenName] = useState(''); const [benAcc, setBenAcc] = useState('')
  const [loading] = useState(false)
  const txns = account ? getTransactionsForAccount(account.id) : []
  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0)
  const monthTx = useMemo(() => txns.filter((t) => t.date.slice(0, 7) === new Date().toISOString().slice(0, 7)), [txns])
  const income = monthTx.filter((t) => t.type === 'credit').reduce((s, t) => s + t.amount, 0)
  const expense = monthTx.filter((t) => t.type === 'debit').reduce((s, t) => s + t.amount, 0)
  const myBens = customer ? db.beneficiaries.filter((b) => b.customerId === customer.id) : []
  const myNotes = db.notifications.filter((n) => n.profileId === session?.userId)
  const refresh = () => setDb(getDB())
  const goTab = (t) => setParams(t === 'overview' ? {} : { tab: t })

  const downloadStatement = () => {
    if (!account) return
    const rows = [['Date', 'Description', 'Reference', 'Type', 'Amount (INR)'], ...txns.map((t) => [t.date.slice(0, 10), t.description, t.reference, t.type, t.amount])]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `NOVA-statement-${account.accountNumber}.csv`; a.click(); URL.revokeObjectURL(url)
    notify('Account statement downloaded (CSV).')
  }
  const saveBeneficiary = (e) => {
    e.preventDefault()
    try { addBeneficiary(customer.id, { name: benName, accountNumber: benAcc }); setBenName(''); setBenAcc(''); refresh(); notify('Beneficiary added.') } catch (err) { notify(err.message, 'error') }
  }
  if (!customer || !account) return <Layout role="customer" title="Dashboard"><div className="glass p-8 text-center"><p className="font-bold">No account found for this profile.</p><p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>Please contact support or sign up again.</p></div></Layout>
  if (loading) return <Layout role="customer" title="Dashboard"><div className="skel h-40" /><div className="grid md:grid-cols-3 gap-4 mt-4"><div className="skel h-24" /><div className="skel h-24" /><div className="skel h-24" /></div></Layout>

  return (
    <Layout role="customer" title={`Welcome back, ${session?.name?.split(' ')[0] || 'Customer'}`}>
      <div className="flex flex-wrap gap-2 mb-5">
        {['overview', 'transactions', 'beneficiaries', 'profile'].map((t) => (
          <button key={t} onClick={() => goTab(t)} className={tab === t ? 'btn-primary !py-2 capitalize' : 'btn-ghost !py-2 capitalize'}>{t}</button>
        ))}
        <span className="flex-1" />
        <button className="btn-primary flex items-center gap-2" onClick={() => setTransferOpen(true)}><Send size={16} /> Transfer money</button>
        <button className="btn-ghost flex items-center gap-2" onClick={downloadStatement}><Download size={16} /> Statement</button>
      </div>

      {tab === 'overview' && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={Wallet} label="Total balance" value={showBal ? formatINR(totalBalance) : '₹ ••••••'} sub={`${accounts.length} account${accounts.length > 1 ? 's' : ''} · tap eye to hide`} />
            <StatCard icon={ArrowDownLeft} label="Income this month" value={formatINR(income)} sub="Credits in current month" accent="#0d9488" />
            <StatCard icon={ArrowUpLeft} label="Spent this month" value={formatINR(expense)} sub="Debits in current month" accent="#f43f5e" />
            <StatCard icon={CreditCard} label="Primary account" value={account.accountNumber} sub={`${account.type} · ${account.status}`} accent="#38bdf8" />
          </div>
          <div className="glass p-5 mt-5">
            <div className="flex flex-wrap items-center gap-3">
              <div><p className="text-sm" style={{ color: 'var(--muted)' }}>Viewing account</p><p className="font-bold text-lg">{account.accountNumber} — {account.type}</p></div>
              <select className="input !w-auto" value={account.id} onChange={(e) => setAccId(e.target.value)} aria-label="Select account">{accounts.map((a) => <option key={a.id} value={a.id}>{a.accountNumber} — {a.type}</option>)}</select>
              <button className="btn-ghost !py-2 flex items-center gap-2" onClick={() => setShowBal(!showBal)}>{showBal ? <EyeOff size={16} /> : <Eye size={16} />}{showBal ? 'Hide' : 'Show'} balance</button>
              <span className="flex-1" />
              <p className="text-2xl font-extrabold">{showBal ? formatINR(account.balance) : '₹ ••••••'}</p>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${account.status === 'active' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}>{account.status.toUpperCase()}</span>
            </div>
          </div>
          <div className="grid lg:grid-cols-2 gap-5 mt-5">
            <div className="glass p-5"><h3 className="font-bold mb-3">Income vs Expense — last 6 months</h3><MonthlyChart data={monthlySummary(account.id)} /></div>
            <div className="glass p-5"><h3 className="font-bold mb-3">Where you spend</h3><CategoryPie data={categoryBreakdown(account.id)} /></div>
          </div>
          <div className="glass p-5 mt-5">
            <div className="flex items-center justify-between mb-2"><h3 className="font-bold">Recent transactions</h3><button className="text-emerald-500 text-sm font-semibold" onClick={() => goTab('transactions')}>View all →</button></div>
            <TxTable transactions={txns.slice(0, 6)} />
          </div>
          <div className="glass p-5 mt-5">
            <h3 className="font-bold mb-3 flex items-center gap-2"><Bell size={18} /> Notifications ({myNotes.filter((n) => !n.read).length} unread)</h3>
            {myNotes.length === 0 ? <p className="text-sm" style={{ color: 'var(--muted)' }}>No notifications yet.</p> : myNotes.slice(0, 5).map((n) => (
              <button key={n.id} onClick={() => { markNotificationRead(n.id); refresh() }} className="w-full text-left py-2 border-t first:border-0" style={{ borderColor: 'var(--border)' }}>
                <span className="flex gap-2"><span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.read ? 'bg-slate-400' : 'bg-emerald-500'}`} /><span><b className="text-sm">{n.title}</b><span className="block text-sm" style={{ color: 'var(--muted)' }}>{n.message}</span></span></span>
              </button>
            ))}
          </div>
        </>
      )}

      {tab === 'transactions' && (
        <div className="glass p-5"><h3 className="font-bold mb-1">Transaction history — {account.accountNumber}</h3><p className="text-sm mb-4" style={{ color: 'var(--muted)' }}>Search and filter all transactions on this account.</p><TxTable transactions={txns} /></div>
      )}

      {tab === 'beneficiaries' && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="glass p-5"><h3 className="font-bold mb-3">Saved beneficiaries</h3>
            {myBens.length === 0 ? <p className="text-sm" style={{ color: 'var(--muted)' }}>No beneficiaries saved yet.</p> : myBens.map((b) => (
              <div key={b.id} className="flex items-center gap-3 py-3 border-t first:border-0" style={{ borderColor: 'var(--border)' }}>
                <span className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold">{b.name[0]}</span>
                <span className="flex-1"><b>{b.name}</b><span className="block text-sm" style={{ color: 'var(--muted)' }}>{b.accountNumber} · {b.nickname}</span></span>
                <button className="btn-primary !py-1.5 !px-3 text-sm" onClick={() => setTransferOpen(true)}>Send</button>
              </div>
            ))}
          </div>
          <div className="glass p-5"><h3 className="font-bold mb-3">Add beneficiary</h3>
            <form onSubmit={saveBeneficiary}>
              <label className="label">Beneficiary name</label><input className="input mb-3" value={benName} onChange={(e) => setBenName(e.target.value)} placeholder="Priya Nair" required />
              <label className="label">Account number</label><input className="input mb-3" value={benAcc} onChange={(e) => setBenAcc(e.target.value.toUpperCase())} placeholder="NOVA1001003" required />
              <button className="btn-primary w-full" type="submit"><Plus size={16} className="inline mr-1" />Add beneficiary</button>
            </form>
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="glass p-6 max-w-xl">
          <h3 className="font-bold text-lg flex items-center gap-2"><User size={20} /> Profile</h3>
          <div className="mt-4 space-y-2 text-sm">
            <p className="flex justify-between"><span style={{ color: 'var(--muted)' }}>Name</span><b>{session?.name}</b></p>
            <p className="flex justify-between"><span style={{ color: 'var(--muted)' }}>Email</span><b>{session?.email}</b></p>
            <p className="flex justify-between"><span style={{ color: 'var(--muted)' }}>Role</span><b className="capitalize">{session?.role}</b></p>
            <p className="flex justify-between"><span style={{ color: 'var(--muted)' }}>KYC status</span><b>{customer.kycStatus}</b></p>
            <p className="flex justify-between"><span style={{ color: 'var(--muted)' }}>Account status</span><b>{customer.status}</b></p>
          </div>
          <h4 className="font-bold mt-6 mb-2">Your accounts</h4>
          {accounts.map((a) => <p key={a.id} className="flex justify-between text-sm py-2 border-t" style={{ borderColor: 'var(--border)' }}><span>{a.accountNumber} — {a.type}</span><b>{formatINR(a.balance)} · {a.status}</b></p>)}
          <button className="btn-ghost mt-4" onClick={() => notify('Profile editing is available via support in this demo. Your details are shown above.', 'info')}>Request profile change</button>
        </div>
      )}

      <TransferModal key={account.id} open={transferOpen} onClose={() => setTransferOpen(false)} accounts={accounts} defaultAccountId={account.id} onDone={refresh} />
    </Layout>
  )
}
