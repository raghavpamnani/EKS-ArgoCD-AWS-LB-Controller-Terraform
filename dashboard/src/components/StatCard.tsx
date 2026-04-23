import { clsx } from 'clsx'
import { type LucideIcon } from 'lucide-react'

interface Props {
  label: string
  value: string | number
  sub?: string
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'cyan' | 'orange'
  Icon?: LucideIcon
}

const colorMap = {
  blue: { icon: 'text-accent-blue', bg: 'bg-accent-blue/10', border: 'border-accent-blue/20' },
  green: { icon: 'text-accent-green', bg: 'bg-accent-green/10', border: 'border-accent-green/20' },
  yellow: { icon: 'text-accent-yellow', bg: 'bg-accent-yellow/10', border: 'border-accent-yellow/20' },
  red: { icon: 'text-accent-red', bg: 'bg-accent-red/10', border: 'border-accent-red/20' },
  purple: { icon: 'text-accent-purple', bg: 'bg-accent-purple/10', border: 'border-accent-purple/20' },
  cyan: { icon: 'text-accent-cyan', bg: 'bg-accent-cyan/10', border: 'border-accent-cyan/20' },
  orange: { icon: 'text-accent-orange', bg: 'bg-accent-orange/10', border: 'border-accent-orange/20' },
}

export function StatCard({ label, value, sub, color = 'blue', Icon }: Props) {
  const c = colorMap[color]
  return (
    <div className={clsx('bg-surface-1 border rounded-xl p-4 flex items-start gap-3', c.border)}>
      {Icon && (
        <div className={clsx('p-2 rounded-lg flex-shrink-0', c.bg)}>
          <Icon size={18} className={c.icon} />
        </div>
      )}
      <div className="min-w-0">
        <div className="text-2xl font-bold text-white leading-tight">{value}</div>
        <div className="text-xs font-medium text-gray-400 mt-0.5">{label}</div>
        {sub && <div className="text-xs text-gray-600 mt-1">{sub}</div>}
      </div>
    </div>
  )
}
