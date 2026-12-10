import { useMemo, useState } from 'react'
import { X, CheckCircle2, ArrowRight } from 'lucide-react'
import { getDB, validateTransfer, transferFunds, formatINR } from '../lib/store.js'
import { useToast } from '../contexts/AppContext.jsx'

export default function TransferModal({ open, onClose, accounts = [], defaultAccountId, onDone, preselectBeneficiary }) {
  const { notify } = useToast()
  const db = getDB()
  const [fromId, setFromId] = useState(defaultAccountId || '')
  const [to, setTo] = useState(preselectBeneficiary || '')
  const [amount, setAmount] = useState('')
  const [desc, setDesc] = useState('Fund transfer')
  const [step, setStep] = useState('form') // form | confirm | success
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const fromAcc = db.bank_accounts.find((a) => a.id === fromId)
  const validationError = useMemo(() => (step === 'form' && fromId && to && amount ? validateTransfer({ fromAccountId: fromId, toAccountNumber: to, amount }) : null), [fromId, to, amount, step])
  if (!open) return null
  const reset = () => { setStep('form'); setError(''); setResult(null); setAmount(''); setDesc('Fund transfer'); setTo(preselectBeneficiary || '') }
  const doTransfer = () => {
    setBusy(true); setError('')
    try {
      const r = transferFunds({ fromAccountId: fromId, toAccountNumber: to, amount, description: desc, idempotencyKey: `idem_${fromId}_${to}_${amount}_${desc}` })
      setResult(r); setStep('success'); notify(`Transfer successful — Ref ${r.reference}`)
      onDone?.(r)
    } catch (e) { setError(e.message); setStep('form') } finally { setBusy(false) }
  }
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4" style={{ background: 'rgba(2,6,23,.6)' }} role="dialog" aria-modal="true" aria-label="Transfer money">
      <div className="glass w-full max-w-md p-6" style={{ background: 'var(--surface)' }}>
        <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-lg">Transfer Money</h3><button onClick={() => { reset(); onClose() }} aria-label="Close"><X size={20} /></button></div>
        {step === 'success' && result ? (
          <div className="text-center py-4">
            <CheckCircle2 size={56} className="mx-auto text-emerald-500" />
            <h4 className="font-bold text-lg mt-3">Transfer Successful</h4>
            <p className="text-2xl font-extrabold mt-2">{formatINR(result.amount)}</p>
            <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>{result.fromAccount} → {result.toAccount}</p>
            <div className="glass p-3 mt-4 text-left text-sm"><p>Reference ID: <b>{result.reference}</b></p><p>New balance: <b>{formatINR(result.fromBalance)}</b></p><p>Date: {new Date(result.date).toLocaleString('en-IN')}</p></div>
            <button className="btn-primary w-full mt-5" onClick={() => { reset(); onClose() }}>Done</button>
          </div>
        ) : step === 'confirm' ? (
          <div>
            <p className="text-sm mb-4" style={{ color: 'var(--muted)' }}>Please confirm this transfer. It cannot be undone.</p>
            <div className="space-y-2 text-sm">
              <p className="flex justify-between"><span>From</span><b>{fromAcc?.accountNumber} ({fromAcc?.type})</b></p>
              <p className="flex justify-between"><span>To</span><b>{to.toUpperCase()}</b></p>
              <p className="flex justify-between"><span>Description</span><b>{desc}</b></p>
              <p className="flex justify-between text-lg"><span>Amount</span><b>{formatINR(amount)}</b></p>
            </div>
            {error && <p className="text-rose-500 text-sm mt-3">{error}</p>}
            <div className="flex gap-2 mt-5"><button className="btn-ghost flex-1" onClick={() => setStep('form')}>Back</button><button className="btn-primary flex-1" disabled={busy} onClick={doTransfer}>{busy ? 'Processing…' : 'Confirm Transfer'}</button></div>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); const err = validateTransfer({ fromAccountId: fromId, toAccountNumber: to, amount }); if (err) { setError(err); return } setError(''); setStep('confirm') }}>
            <label className="label">From account</label>
            <select className="input mb-3" value={fromId} onChange={(e) => setFromId(e.target.value)} required>
              <option value="">Select account</option>
              {(accounts.length ? accounts : db.bank_accounts.filter((a) => a.id === fromId)).map((a) => <option key={a.id} value={a.id}>{a.accountNumber} — {a.type} ({formatINR(a.balance)})</option>)}
            </select>
            <label className="label">Recipient account number</label>
            <input className="input mb-1" placeholder="NOVA1001003" value={to} onChange={(e) => setTo(e.target.value.toUpperCase())} required />
            <p className="text-xs mb-3" style={{ color: 'var(--muted)' }}>Saved: Priya NOVA1001003 · Kabir NOVA1001004</p>
            <label className="label">Amount (₹)</label>
            <input className="input mb-3" type="number" min="1" step="0.01" placeholder="5,000" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            <label className="label">Description</label>
            <input className="input mb-3" value={desc} onChange={(e) => setDesc(e.target.value)} />
            {(error || validationError) && <p className="text-rose-500 text-sm mb-3">{error || validationError}</p>}
            {fromAcc && <p className="text-xs mb-3" style={{ color: 'var(--muted)' }}>Available balance: {formatINR(fromAcc.balance)}</p>}
            <button className="btn-primary w-full flex items-center justify-center gap-2" type="submit">Review Transfer <ArrowRight size={16} /></button>
          </form>
        )}
      </div>
    </div>
  )
}
