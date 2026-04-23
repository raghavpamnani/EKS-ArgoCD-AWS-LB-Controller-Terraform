import { clsx } from 'clsx'

interface Props {
  value: number
  max?: number
  label?: string
  showValue?: boolean
}

function colorForPct(pct: number) {
  if (pct >= 85) return 'bg-accent-red'
  if (pct >= 65) return 'bg-accent-yellow'
  return 'bg-accent-blue'
}

export function ProgressBar({ value, max = 100, label, showValue = true }: Props) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="flex justify-between mb-1">
          {label && <span className="text-xs text-gray-500">{label}</span>}
          {showValue && <span className={clsx('text-xs font-mono font-medium', pct >= 85 ? 'text-accent-red' : pct >= 65 ? 'text-accent-yellow' : 'text-accent-blue')}>{pct.toFixed(1)}%</span>}
        </div>
      )}
      <div className="h-1.5 bg-surface-3 rounded-full overflow-hidden">
        <div className={clsx('h-full rounded-full transition-all duration-700', colorForPct(pct))} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
