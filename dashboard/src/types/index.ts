export type HealthStatus = 'healthy' | 'degraded' | 'critical' | 'unknown' | 'pending'

export interface MetricPoint {
  time: string
  value: number
}

export interface EKSCluster {
  name: string
  version: string
  region: string
  status: HealthStatus
  endpoint: string
  nodeGroups: NodeGroup[]
  addons: Addon[]
  oidcEnabled: boolean
  authMode: string
}

export interface NodeGroup {
  name: string
  type: 'ON_DEMAND' | 'SPOT'
  instanceTypes: string[]
  desiredSize: number
  minSize: number
  maxSize: number
  currentSize: number
  status: HealthStatus
  cpuUtilization: number
  memoryUtilization: number
  availabilityZones: string[]
}

export interface Addon {
  name: string
  version: string
  status: HealthStatus
}

export interface EC2Instance {
  id: string
  name: string
  type: string
  state: 'running' | 'stopped' | 'terminated' | 'pending'
  publicIp?: string
  privateIp: string
  availabilityZone: string
  ami: string
  launchTime: string
  cpuMetrics: MetricPoint[]
  networkIn: MetricPoint[]
  networkOut: MetricPoint[]
  iamRole: string
  volumeSize: number
}

export interface ArgoApplication {
  name: string
  namespace: string
  syncStatus: 'Synced' | 'OutOfSync' | 'Unknown'
  healthStatus: 'Healthy' | 'Degraded' | 'Progressing' | 'Suspended' | 'Missing'
  repo: string
  targetRevision: string
  lastSync: string
  images: string[]
  resources: number
}

export interface HelmRelease {
  name: string
  chart: string
  version: string
  namespace: string
  status: 'deployed' | 'failed' | 'pending' | 'superseded'
  revision: number
  updated: string
}

export interface VPC {
  id: string
  name: string
  cidr: string
  region: string
  publicSubnets: Subnet[]
  privateSubnets: Subnet[]
  natGateways: NatGateway[]
  securityGroups: SecurityGroup[]
}

export interface Subnet {
  id: string
  name: string
  cidr: string
  az: string
  availableIPs: number
}

export interface NatGateway {
  id: string
  az: string
  elasticIp: string
  state: string
}

export interface SecurityGroup {
  id: string
  name: string
  description: string
  inboundRules: number
  outboundRules: number
}

export interface LogEntry {
  id: string
  timestamp: string
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'
  source: string
  message: string
}

export interface PipelineEvent {
  id: string
  timestamp: string
  type: 'deploy' | 'sync' | 'rollback' | 'scale' | 'alert'
  resource: string
  status: 'success' | 'failed' | 'running' | 'pending'
  message: string
  duration?: string
}

export interface DashboardData {
  cluster: EKSCluster
  ec2Instances: EC2Instance[]
  argoApplications: ArgoApplication[]
  helmReleases: HelmRelease[]
  vpc: VPC
  logs: LogEntry[]
  events: PipelineEvent[]
  lastRefresh: string
}
