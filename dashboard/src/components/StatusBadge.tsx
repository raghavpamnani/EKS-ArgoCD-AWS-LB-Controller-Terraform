import { clsx } from 'clsx'
import { CheckCircle, AlertTriangle, XCircle, Clock, HelpCircle, type LucideIcon } from 'lucide-react'
import { HealthStatus } from '../types'

interface Props {
  status: HealthStatus | string
  size?: 'sm' | 'md'
}

const config: Record<string, { label: string; className: string; Icon: LucideIcon }> = {
  healthy: { label: 'Healthy', className: 'text-accent-green bg-accent-green/10 border-accent-green/30', Icon: CheckCircle },
  Healthy: { label: 'Healthy', className: 'text-accent-green bg-accent-green/10 border-accent-green/30', Icon: CheckCircle },
  Synced: { label: 'Synced', className: 'text-accent-green bg-accent-green/10 border-accent-green/30', Icon: CheckCircle },
  deployed: { label: 'Deployed', className: 'text-accent-green bg-accent-green/10 border-accent-green/30', Icon: CheckCircle },
  running: { label: 'Running', className: 'text-accent-green bg-accent-green/10 border-accent-green/30', Icon: CheckCircle },
  success: { label: 'Success', className: 'text-accent-green bg-accent-green/10 border-accent-green/30', Icon: CheckCircle },
  available: { label: 'Available', className: 'text-accent-green bg-accent-green/10 border-accent-green/30', Icon: CheckCircle },
  degraded: { label: 'Degraded', className: 'text-accent-yellow bg-accent-yellow/10 border-accent-yellow/30', Icon: AlertTriangle },
  Degraded: { label: 'Degraded', className: 'text-accent-yellow bg-accent-yellow/10 border-accent-yellow/30', Icon: AlertTriangle },
  Progressing: { label: 'Progressing', className: 'text-accent-yellow bg-accent-yellow/10 border-accent-yellow/30', Icon: AlertTriangle },
  OutOfSync: { label: 'Out of Sync', className: 'text-accent-yellow bg-accent-yellow/10 border-accent-yellow/30', Icon: AlertTriangle },
  pending: { label: 'Pending', className: 'text-accent-yellow bg-accent-yellow/10 border-accent-yellow/30', Icon: Clock },
  Suspended: { label: 'Suspended', className: 'text-accent-yellow bg-accent-yellow/10 border-accent-yellow/30', Icon: Clock },
  critical: { label: 'Critical', className: 'text-accent-red bg-accent-red/10 border-accent-red/30', Icon: XCircle },
  failed: { label: 'Failed', className: 'text-accent-red bg-accent-red/10 border-accent-red/30', Icon: XCircle },
  stopped: { label: 'Stopped', className: 'text-accent-red bg-accent-red/10 border-accent-red/30', Icon: XCircle },
  terminated: { label: 'Terminated', className: 'text-surface-3 bg-surface-3/10 border-surface-3/30', Icon: XCircle },
  unknown: { label: 'Unknown', className: 'text-gray-400 bg-gray-400/10 border-gray-400/30', Icon: HelpCircle },
  Unknown: { label: 'Unknown', className: 'text-gray-400 bg-gray-400/10 border-gray-400/30', Icon: HelpCircle },
  Missing: { label: 'Missing', className: 'text-gray-400 bg-gray-400/10 border-gray-400/30', Icon: HelpCircle },
}

export function StatusBadge({ status, size = 'sm' }: Props) {
  const cfg = config[status] ?? { label: status, className: 'text-gray-400 bg-gray-400/10 border-gray-400/30', Icon: HelpCircle }
  const { label, className, Icon } = cfg
  return (
    <span className={clsx('inline-flex items-center gap-1 border rounded-full font-medium', className, size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm')}>
      <Icon size={size === 'sm' ? 10 : 13} className="flex-shrink-0" />
      {label}
    </span>
  )
}
