import { useMemo, useState } from 'react'
import { Search, ArrowDownLeft, ArrowUpRight, Flag } from 'lucide-react'
import { formatINR, fmtDate } from '../lib/store.js'

export default function TxTable({ transactions = [], onFlag, showFlag = false }) {
  const [q, setQ] = useState('')
  const [type, setType] = useState('all')
  const [cat, setCat] = useState('all')
  const cats = useMemo(() => [...new Set(transactions.map((t) => t.category))], [transactions])
  const filtered = transactions.filter((t) => {
    const hay = `${t.description} ${t.counterparty} ${t.reference} ${t.amount}`.toLowerCase()
    return hay.includes(q.toLowerCase()) && (type === 'all' || t.type === type) && (cat === 'all' || t.category === cat)
  })
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
          <input className="input !pl-9" placeholder="Search description, reference or amount…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search transactions" />
        </div>
        <select className="input !w-auto" value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by type">
          <option value="all">All types</option><option value="credit">Credit</option><option value="debit">Debit</option>
        </select>
        <select className="input !w-auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category">
          <option value="all">All categories</option>{cats.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      {filtered.length === 0 ? (
        <div className="text-center py-10"><p className="font-semibold">No transactions found</p><p className="text-sm" style={{ color: 'var(--muted)' }}>Try a different search or filter.</p></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead><tr className="text-left" style={{ color: 'var(--muted)' }}><th className="py-2 font-semibold">Transaction</th><th className="py-2 font-semibold">Date</th><th className="py-2 font-semibold">Category</th><th className="py-2 font-semibold text-right">Amount</th>{showFlag ? <th className="py-2 text-right font-semibold">Flag</th> : null}</tr></thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-t" style={{ borderColor: 'var(--border)' }}>
                  <td className="py-3 pr-2"><div className="flex items-center gap-3">
                    <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${t.type === 'credit' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'}`}>{t.type === 'credit' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}</span>
                    <span><span className="block font-medium">{t.description}</span><span className="block text-xs" style={{ color: 'var(--muted)' }}>{t.reference}{t.flagged ? ' • ⚑ flagged' : ''}</span></span>
                  </div></td>
                  <td className="py-3 whitespace-nowrap">{fmtDate(t.date)}</td>
                  <td className="py-3"><span className="px-2 py-1 rounded-full text-xs font-medium" style={{ background: 'var(--surface2)' }}>{t.category}</span></td>
                  <td className={`py-3 text-right font-bold whitespace-nowrap ${t.type === 'credit' ? 'text-emerald-500' : 'text-rose-500'}`}>{t.type === 'credit' ? '+' : '−'} {formatINR(t.amount)}</td>
                  {showFlag ? <td className="py-3 text-right">{!t.flagged && onFlag ? <button className="btn-ghost !py-1 !px-2 text-xs" onClick={() => onFlag(t)}><Flag size={12} className="inline mr-1" />Flag</button> : <span className="text-xs text-amber-500 font-semibold">Flagged</span>}</td> : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs mt-3" style={{ color: 'var(--muted)' }}>Showing {filtered.length} of {transactions.length} transactions</p>
    </div>
  )
}
