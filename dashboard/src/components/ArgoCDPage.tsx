import { GitBranch, GitCommit, Box, RefreshCw } from 'lucide-react'
import { ArgoApplication } from '../types'
import { Card } from './Card'
import { StatusBadge } from './StatusBadge'
import { StatCard } from './StatCard'
import { formatDistanceToNow } from 'date-fns'

interface Props { applications: ArgoApplication[] }

export function ArgoCDPage({ applications }: Props) {
  const synced = applications.filter(a => a.syncStatus === 'Synced').length
  const healthy = applications.filter(a => a.healthStatus === 'Healthy').length
  const outOfSync = applications.filter(a => a.syncStatus === 'OutOfSync').length
  const totalResources = applications.reduce((s, a) => s + a.resources, 0)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Apps" value={applications.length} color="purple" Icon={Box} />
        <StatCard label="Synced" value={synced} sub={`${applications.length - synced} out of sync`} color="green" Icon={GitBranch} />
        <StatCard label="Healthy" value={healthy} sub={`${applications.length - healthy} degraded`} color="blue" />
        <StatCard label="K8s Resources" value={totalResources} sub="managed by ArgoCD" color="cyan" />
      </div>

      {outOfSync > 0 && (
        <div className="flex items-center gap-3 bg-accent-yellow/10 border border-accent-yellow/30 rounded-xl px-4 py-3">
          <RefreshCw size={14} className="text-accent-yellow flex-shrink-0" />
          <span className="text-sm text-accent-yellow font-medium">
            {outOfSync} application{outOfSync > 1 ? 's are' : ' is'} out of sync — a manual sync or drift may be required.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {applications.map(app => (
          <Card
            key={app.name}
            title={app.name}
            subtitle={`namespace: ${app.namespace}`}
            headerRight={
              <div className="flex gap-1.5">
                <StatusBadge status={app.syncStatus} />
                <StatusBadge status={app.healthStatus} />
              </div>
            }
          >
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <GitCommit size={12} className="text-gray-500 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-xs text-gray-500">Repo</div>
                  <div className="text-xs font-mono text-gray-300 break-all">{app.repo}</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-surface-2">
                <div>
                  <div className="text-xs text-gray-500">Revision</div>
                  <div className="text-xs font-mono text-white mt-0.5">{app.targetRevision}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Resources</div>
                  <div className="text-xs font-mono text-white mt-0.5">{app.resources}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Last Sync</div>
                  <div className="text-xs text-gray-400 mt-0.5">{formatDistanceToNow(new Date(app.lastSync), { addSuffix: true })}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-surface-2">
                <div className="text-xs text-gray-500 mb-1.5">Images</div>
                <div className="flex flex-wrap gap-1.5">
                  {app.images.map(img => (
                    <span key={img} className="text-xs font-mono bg-surface-3 text-gray-300 px-2 py-0.5 rounded border border-surface-3">
                      {img}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
