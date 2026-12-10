import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts'
import { formatINR } from '../lib/store.js'

const COLORS = ['#10b981', '#0d9488', '#38bdf8', '#f59e0b', '#f43f5e', '#8b5cf6']
export function MonthlyChart({ data = [] }) {
  if (!data.length) return <p className="text-sm py-8 text-center" style={{ color: 'var(--muted)' }}>No chart data yet.</p>
  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="month" tick={{ fill: 'var(--muted)', fontSize: 12 }} />
          <YAxis tick={{ fill: 'var(--muted)', fontSize: 12 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
          <Tooltip formatter={(v) => formatINR(v)} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12 }} />
          <Bar dataKey="income" fill="#10b981" radius={[6, 6, 0, 0]} name="Income" />
          <Bar dataKey="expense" fill="#f43f5e" radius={[6, 6, 0, 0]} name="Expense" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
export function CategoryPie({ data = [] }) {
  if (!data.length) return <p className="text-sm py-8 text-center" style={{ color: 'var(--muted)' }}>No spending data yet.</p>
  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={85} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip formatter={(v) => formatINR(v)} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12 }} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
