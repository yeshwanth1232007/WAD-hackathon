export default function StatCard({ icon: Icon, label, value, sub, accent = '#10b981' }) {
  return (
    <div className="glass card-hover p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium" style={{ color: 'var(--muted)' }}>{label}</p>
        <span className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${accent}22`, color: accent }}>{Icon ? <Icon size={20} /> : null}</span>
      </div>
      <p className="text-2xl font-extrabold mt-2">{value}</p>
      {sub ? <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>{sub}</p> : null}
    </div>
  )
}
