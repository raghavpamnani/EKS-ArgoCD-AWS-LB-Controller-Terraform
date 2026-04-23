import { Network, Globe, Lock, Shield, ArrowUpDown } from 'lucide-react'
import { VPC } from '../types'
import { Card } from './Card'
import { StatCard } from './StatCard'
import { StatusBadge } from './StatusBadge'

interface Props { vpc: VPC }

export function NetworkPage({ vpc }: Props) {
  const totalIPs = [...vpc.publicSubnets, ...vpc.privateSubnets].reduce((s, sub) => s + sub.availableIPs, 0)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="VPC CIDR" value={vpc.cidr} sub={vpc.id} color="blue" Icon={Network} />
        <StatCard label="Public Subnets" value={vpc.publicSubnets.length} sub="internet-facing" color="green" Icon={Globe} />
        <StatCard label="Private Subnets" value={vpc.privateSubnets.length} sub="internal only" color="purple" Icon={Lock} />
        <StatCard label="Available IPs" value={totalIPs.toLocaleString()} sub="across all subnets" color="cyan" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Public subnets */}
        <Card title="Public Subnets" subtitle="ELB + EC2 facing">
          <div className="space-y-2">
            {vpc.publicSubnets.map(sub => (
              <div key={sub.id} className="flex items-center justify-between bg-surface-2 rounded-lg px-3 py-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Globe size={12} className="text-accent-green" />
                    <span className="text-xs font-medium text-white">{sub.name}</span>
                    <span className="text-xs text-gray-500 font-mono">{sub.az}</span>
                  </div>
                  <div className="text-xs font-mono text-gray-500 mt-0.5">{sub.cidr}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-mono text-accent-green">{sub.availableIPs.toLocaleString()}</div>
                  <div className="text-xs text-gray-600">avail IPs</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Private subnets */}
        <Card title="Private Subnets" subtitle="EKS nodes · internal-elb">
          <div className="space-y-2">
            {vpc.privateSubnets.map(sub => (
              <div key={sub.id} className="flex items-center justify-between bg-surface-2 rounded-lg px-3 py-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Lock size={12} className="text-accent-purple" />
                    <span className="text-xs font-medium text-white">{sub.name}</span>
                    <span className="text-xs text-gray-500 font-mono">{sub.az}</span>
                  </div>
                  <div className="text-xs font-mono text-gray-500 mt-0.5">{sub.cidr}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-mono text-accent-purple">{sub.availableIPs.toLocaleString()}</div>
                  <div className="text-xs text-gray-600">avail IPs</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* NAT Gateways */}
        <Card title="NAT Gateways" subtitle="Outbound internet for private subnets">
          <div className="space-y-2">
            {vpc.natGateways.map(ngw => (
              <div key={ngw.id} className="flex items-center justify-between bg-surface-2 rounded-lg px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <ArrowUpDown size={13} className="text-accent-orange" />
                  <div>
                    <div className="text-xs font-mono text-white">{ngw.id}</div>
                    <div className="text-xs text-gray-500">{ngw.az}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-gray-400">{ngw.elasticIp}</span>
                  <StatusBadge status={ngw.state} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Security Groups */}
        <Card title="Security Groups" subtitle="Cluster and EC2 access controls">
          <div className="space-y-2">
            {vpc.securityGroups.map(sg => (
              <div key={sg.id} className="bg-surface-2 rounded-lg px-3 py-2.5">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Shield size={12} className="text-accent-yellow" />
                    <span className="text-xs font-medium text-white">{sg.name}</span>
                  </div>
                  <span className="text-xs font-mono text-gray-500">{sg.id}</span>
                </div>
                <div className="text-xs text-gray-500 mb-2">{sg.description}</div>
                <div className="flex gap-4">
                  <span className="text-xs text-gray-400">Inbound: <span className="text-white font-medium">{sg.inboundRules}</span></span>
                  <span className="text-xs text-gray-400">Outbound: <span className="text-white font-medium">{sg.outboundRules}</span></span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
