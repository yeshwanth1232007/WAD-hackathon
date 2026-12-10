import { CheckCircle2, AlertTriangle, Info } from 'lucide-react'
import { useToast } from '../contexts/AppContext.jsx'
export default function Toast() {
  const { toasts } = useToast()
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2.5rem)]">
      {toasts.map((t) => (
        <div key={t.id} role="status" className="glass p-3.5 flex items-start gap-3 shadow-lg" style={{ borderLeft: `4px solid ${t.type === 'error' ? '#f43f5e' : t.type === 'info' ? '#38bdf8' : '#10b981'}` }}>
          {t.type === 'error' ? <AlertTriangle className="text-rose-500 shrink-0" size={18} /> : t.type === 'info' ? <Info className="text-sky-400 shrink-0" size={18} /> : <CheckCircle2 className="text-emerald-500 shrink-0" size={18} />}
          <span className="text-sm font-medium">{t.message}</span>
        </div>
      ))}
    </div>
  )
}
