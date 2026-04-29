import { Cpu, HardDrive, MapPin, Clock, Shield, type LucideIcon } from 'lucide-react'
import { EC2Instance } from '../types'
import { Card } from './Card'
import { StatusBadge } from './StatusBadge'
import { MetricChart } from './MetricChart'
import { formatDistanceToNow } from 'date-fns'

interface Props { instances: EC2Instance[] }

export function EC2Page({ instances }: Props) {
  return (
    <div className="space-y-6">
      {instances.map(inst => (
        <div key={inst.id} className="space-y-4">
          {/* Instance header */}
          <Card
            title={inst.name}
            subtitle={inst.id}
            headerRight={<StatusBadge status={inst.state} size="md" />}
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Detail icon={Cpu} label="Instance Type" value={inst.type} />
              <Detail icon={MapPin} label="AZ" value={inst.availabilityZone} />
              <Detail icon={Shield} label="IAM Role" value={inst.iamRole} />
              <Detail icon={HardDrive} label="Root Volume" value={`${inst.volumeSize} GB`} />
              <Detail icon={MapPin} label="Private IP" value={inst.privateIp} mono />
              {inst.publicIp && <Detail icon={MapPin} label="Public IP" value={inst.publicIp} mono />}
              <Detail icon={Clock} label="Launched" value={formatDistanceToNow(new Date(inst.launchTime), { addSuffix: true })} />
            </div>
          </Card>

          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card title="CPU Utilization" subtitle="CloudWatch · 30s interval">
              <div className="mb-2">
                <span className="text-2xl font-bold text-white">
                  {inst.cpuMetrics[inst.cpuMetrics.length - 1].value.toFixed(1)}
                </span>
                <span className="text-sm text-gray-500 ml-1">%</span>
              </div>
              <MetricChart data={inst.cpuMetrics} color="#3b82f6" unit="%" height={100} showGrid />
            </Card>

            <Card title="Network In" subtitle="MB/s">
              <div className="mb-2">
                <span className="text-2xl font-bold text-white">
                  {inst.networkIn[inst.networkIn.length - 1].value.toFixed(2)}
                </span>
                <span className="text-sm text-gray-500 ml-1">MB/s</span>
              </div>
              <MetricChart data={inst.networkIn} color="#22c55e" unit=" MB/s" height={100} showGrid />
            </Card>

            <Card title="Network Out" subtitle="MB/s">
              <div className="mb-2">
                <span className="text-2xl font-bold text-white">
                  {inst.networkOut[inst.networkOut.length - 1].value.toFixed(2)}
                </span>
                <span className="text-sm text-gray-500 ml-1">MB/s</span>
              </div>
              <MetricChart data={inst.networkOut} color="#a855f7" unit=" MB/s" height={100} showGrid />
            </Card>
          </div>
        </div>
      ))}

      {instances.length === 0 && (
        <div className="text-center py-16 text-gray-500">No EC2 instances found.</div>
      )}
    </div>
  )
}

function Detail({ icon: Icon, label, value, mono = false }: { icon: LucideIcon; label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start gap-2">
      <Icon size={13} className="text-gray-500 mt-0.5 flex-shrink-0" />
      <div>
        <div className="text-xs text-gray-500">{label}</div>
        <div className={`text-xs text-white mt-0.5 ${mono ? 'font-mono' : 'font-medium'}`}>{value}</div>
      </div>
    </div>
  )
}
