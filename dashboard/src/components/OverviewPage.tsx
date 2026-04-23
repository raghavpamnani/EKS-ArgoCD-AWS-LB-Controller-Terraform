import { Container, Server, GitBranch, Package, AlertTriangle, CheckCircle } from 'lucide-react'
import { DashboardData } from '../types'
import { StatCard } from './StatCard'
import { Card } from './Card'
import { StatusBadge } from './StatusBadge'
import { MetricChart } from './MetricChart'
import { formatDistanceToNow } from 'date-fns'

interface Props {
  data: DashboardData
}

export function OverviewPage({ data }: Props) {
  const { cluster, ec2Instances, argoApplications, helmReleases, events } = data

  const totalNodes = cluster.nodeGroups.reduce((s, ng) => s + ng.currentSize, 0)
  const syncedApps = argoApplications.filter(a => a.syncStatus === 'Synced').length
  const healthyApps = argoApplications.filter(a => a.healthStatus === 'Healthy').length
  const failedEvents = events.filter(e => e.status === 'failed').length

  return (
    <div className="space-y-6">
      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="EKS Nodes" value={totalNodes} sub={`v${cluster.version} · ${cluster.region}`} color="blue" Icon={Container} />
        <StatCard label="EC2 Instances" value={ec2Instances.filter(i => i.state === 'running').length} sub="running" color="green" Icon={Server} />
        <StatCard label="Argo Apps" value={`${syncedApps}/${argoApplications.length}`} sub={`${healthyApps} healthy`} color="purple" Icon={GitBranch} />
        <StatCard label="Helm Releases" value={helmReleases.filter(h => h.status === 'deployed').length} sub="deployed" color="cyan" Icon={Package} />
      </div>

      {/* Cluster health + recent events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Cluster Health" subtitle={cluster.name}>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-1.5 border-b border-surface-2">
              <span className="text-xs text-gray-400">Cluster Status</span>
              <StatusBadge status={cluster.status} />
            </div>
            {cluster.nodeGroups.map(ng => (
              <div key={ng.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-white font-medium">{ng.type === 'ON_DEMAND' ? 'On-Demand' : 'Spot'} Nodes</span>
                    <span className="text-xs text-gray-600 ml-2">{ng.instanceTypes[0]}</span>
                  </div>
                  <span className="text-xs font-mono text-accent-blue">{ng.currentSize} / {ng.maxSize}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">CPU</div>
                    <div className="h-1.5 bg-surface-3 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-accent-blue transition-all duration-700" style={{ width: `${ng.cpuUtilization}%` }} />
                    </div>
                    <div className="text-xs font-mono text-gray-400 mt-0.5">{ng.cpuUtilization.toFixed(1)}%</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Memory</div>
                    <div className="h-1.5 bg-surface-3 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-accent-purple transition-all duration-700" style={{ width: `${ng.memoryUtilization}%` }} />
                    </div>
                    <div className="text-xs font-mono text-gray-400 mt-0.5">{ng.memoryUtilization.toFixed(1)}%</div>
                  </div>
                </div>
              </div>
            ))}
            <div className="pt-2 border-t border-surface-2">
              <div className="text-xs text-gray-500 mb-2">Add-ons</div>
              <div className="flex flex-wrap gap-1.5">
                {cluster.addons.map(a => (
                  <div key={a.name} className="flex items-center gap-1 text-xs bg-surface-2 text-gray-300 px-2 py-0.5 rounded-md">
                    <CheckCircle size={9} className="text-accent-green" />
                    {a.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card title="Recent Events" subtitle="Deployments, syncs, alerts">
          <div className="space-y-2">
            {events.map(evt => {
              const colors: Record<string, string> = {
                success: 'text-accent-green',
                failed: 'text-accent-red',
                running: 'text-accent-yellow',
                pending: 'text-gray-500',
              }
              const typeColors: Record<string, string> = {
                deploy: 'text-accent-blue bg-accent-blue/10',
                sync: 'text-accent-green bg-accent-green/10',
                rollback: 'text-accent-orange bg-accent-orange/10',
                scale: 'text-accent-purple bg-accent-purple/10',
                alert: 'text-accent-red bg-accent-red/10',
              }
              return (
                <div key={evt.id} className="flex items-start gap-2.5 py-2 border-b border-surface-2 last:border-0">
                  <span className={`text-xs font-mono px-1.5 py-0.5 rounded uppercase font-semibold flex-shrink-0 ${typeColors[evt.type]}`}>
                    {evt.type}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-white font-medium truncate">{evt.resource}</span>
                      {evt.status === 'failed' && <AlertTriangle size={11} className="text-accent-red flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-gray-500 truncate">{evt.message}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className={`text-xs font-medium ${colors[evt.status]}`}>{evt.status}</div>
                    <div className="text-xs text-gray-600">{formatDistanceToNow(new Date(evt.timestamp), { addSuffix: true })}</div>
                  </div>
                </div>
              )
            })}
            {failedEvents > 0 && (
              <div className="flex items-center gap-2 pt-1">
                <AlertTriangle size={12} className="text-accent-red" />
                <span className="text-xs text-accent-red font-medium">{failedEvents} failed event{failedEvents > 1 ? 's' : ''} require attention</span>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* EC2 CPU sparkline */}
      {ec2Instances.map(inst => (
        <Card key={inst.id} title={inst.name} subtitle={`${inst.type} · ${inst.availabilityZone} · ${inst.publicIp}`}
          headerRight={<StatusBadge status={inst.state} size="sm" />}>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-xs text-gray-500 mb-2">CPU Utilization</div>
              <MetricChart data={inst.cpuMetrics} color="#3b82f6" unit="%" height={80} />
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-2">Network In (MB/s)</div>
              <MetricChart data={inst.networkIn} color="#22c55e" unit=" MB/s" height={80} />
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-2">Network Out (MB/s)</div>
              <MetricChart data={inst.networkOut} color="#a855f7" unit=" MB/s" height={80} />
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
