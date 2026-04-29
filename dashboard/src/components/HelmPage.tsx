import { Package, Clock, Hash } from 'lucide-react'
import { HelmRelease } from '../types'
import { Card } from './Card'
import { StatusBadge } from './StatusBadge'
import { StatCard } from './StatCard'
import { formatDistanceToNow } from 'date-fns'

interface Props { releases: HelmRelease[] }

export function HelmPage({ releases }: Props) {
  const deployed = releases.filter(r => r.status === 'deployed').length

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total Releases" value={releases.length} color="cyan" Icon={Package} />
        <StatCard label="Deployed" value={deployed} sub="healthy" color="green" />
        <StatCard label="Failed" value={releases.filter(r => r.status === 'failed').length} sub="need attention" color="red" />
      </div>

      <Card title="Helm Releases" subtitle="Managed via Terraform helm_release">
        <div className="space-y-0">
          {releases.map((rel, idx) => (
            <div key={rel.name} className={`flex items-center gap-4 py-3 ${idx < releases.length - 1 ? 'border-b border-surface-2' : ''}`}>
              <div className="p-2 bg-accent-cyan/10 rounded-lg flex-shrink-0">
                <Package size={14} className="text-accent-cyan" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-white">{rel.name}</span>
                  <span className="text-xs text-gray-500 font-mono">{rel.chart}</span>
                </div>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <Hash size={10} />
                    v{rel.version}
                  </span>
                  <span className="text-xs text-gray-600">ns: {rel.namespace}</span>
                  <span className="flex items-center gap-1 text-xs text-gray-600">
                    <Clock size={10} />
                    {formatDistanceToNow(new Date(rel.updated), { addSuffix: true })}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-xs text-gray-500">rev. {rel.revision}</span>
                <StatusBadge status={rel.status} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
