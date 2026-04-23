import { Shield, Cpu, HardDrive, Layers, Zap } from 'lucide-react'
import { EKSCluster } from '../types'
import { Card } from './Card'
import { StatusBadge } from './StatusBadge'
import { ProgressBar } from './ProgressBar'
import { StatCard } from './StatCard'

interface Props { cluster: EKSCluster }

export function EKSPage({ cluster }: Props) {
  const totalNodes = cluster.nodeGroups.reduce((s, ng) => s + ng.currentSize, 0)
  const totalCapacity = cluster.nodeGroups.reduce((s, ng) => s + ng.maxSize, 0)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="K8s Version" value={`v${cluster.version}`} sub="cluster version" color="blue" />
        <StatCard label="Total Nodes" value={totalNodes} sub={`max ${totalCapacity}`} color="green" />
        <StatCard label="Add-ons" value={cluster.addons.length} sub="all active" color="cyan" Icon={Layers} />
        <StatCard label="Auth Mode" value="CONFIG_MAP" sub="OIDC enabled" color="purple" Icon={Shield} />
      </div>

      {/* Cluster details */}
      <Card title="Cluster Details" subtitle={cluster.name}>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3">
          {[
            ['Cluster Name', cluster.name],
            ['Region', cluster.region],
            ['K8s Version', cluster.version],
            ['Status', null],
            ['Endpoint Access', 'Private only'],
            ['OIDC Provider', cluster.oidcEnabled ? 'Enabled' : 'Disabled'],
            ['Auth Mode', cluster.authMode],
          ].map(([label, value]) => (
            <div key={String(label)} className="flex items-center justify-between border-b border-surface-2 py-2 last:border-0">
              <span className="text-xs text-gray-500">{label}</span>
              {label === 'Status' ? (
                <StatusBadge status={cluster.status} />
              ) : (
                <span className="text-xs font-mono text-gray-300">{String(value)}</span>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Node groups */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {cluster.nodeGroups.map(ng => (
          <Card
            key={ng.name}
            title={ng.type === 'ON_DEMAND' ? 'On-Demand Node Group' : 'Spot Node Group'}
            subtitle={ng.name}
            headerRight={<StatusBadge status={ng.status} />}
          >
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-surface-2 rounded-lg py-2">
                  <div className="text-lg font-bold text-white">{ng.minSize}</div>
                  <div className="text-xs text-gray-500">Min</div>
                </div>
                <div className="bg-accent-blue/10 border border-accent-blue/20 rounded-lg py-2">
                  <div className="text-lg font-bold text-accent-blue">{ng.currentSize}</div>
                  <div className="text-xs text-gray-500">Current</div>
                </div>
                <div className="bg-surface-2 rounded-lg py-2">
                  <div className="text-lg font-bold text-white">{ng.maxSize}</div>
                  <div className="text-xs text-gray-500">Max</div>
                </div>
              </div>

              <div className="space-y-3">
                <ProgressBar value={ng.cpuUtilization} label="CPU Utilization" />
                <ProgressBar value={ng.memoryUtilization} label="Memory Utilization" />
              </div>

              <div className="pt-2 border-t border-surface-2 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Capacity Type</span>
                  <span className={`text-xs font-semibold ${ng.type === 'SPOT' ? 'text-accent-yellow' : 'text-accent-blue'}`}>{ng.type}</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-xs text-gray-500">Instance Types</span>
                  <div className="flex flex-wrap gap-1 justify-end max-w-xs">
                    {ng.instanceTypes.slice(0, 3).map(t => (
                      <span key={t} className="text-xs font-mono bg-surface-3 text-gray-300 px-1.5 py-0.5 rounded">{t}</span>
                    ))}
                    {ng.instanceTypes.length > 3 && (
                      <span className="text-xs text-gray-500">+{ng.instanceTypes.length - 3}</span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">AZs</span>
                  <span className="text-xs font-mono text-gray-400">{ng.availabilityZones.join(', ')}</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Add-ons */}
      <Card title="EKS Add-ons" subtitle="Managed cluster add-ons">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {cluster.addons.map(addon => (
            <div key={addon.name} className="bg-surface-2 rounded-lg p-3 border border-surface-3">
              <div className="flex items-center gap-2 mb-2">
                {addon.name === 'vpc-cni' ? <Zap size={14} className="text-accent-orange" />
                  : addon.name === 'coredns' ? <Layers size={14} className="text-accent-blue" />
                  : addon.name.includes('ebs') ? <HardDrive size={14} className="text-accent-purple" />
                  : <Cpu size={14} className="text-accent-cyan" />}
                <span className="text-xs font-medium text-white">{addon.name}</span>
              </div>
              <div className="text-xs font-mono text-gray-500 mb-2">{addon.version}</div>
              <StatusBadge status={addon.status} size="sm" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
