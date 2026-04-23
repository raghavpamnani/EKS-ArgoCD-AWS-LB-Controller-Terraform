import { DashboardData, MetricPoint } from '../types'

function generateMetrics(base: number, variance: number, points = 20): MetricPoint[] {
  const now = Date.now()
  return Array.from({ length: points }, (_, i) => ({
    time: new Date(now - (points - i) * 90_000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    value: Math.max(0, Math.min(100, base + (Math.random() - 0.5) * variance)),
  }))
}

function generateNetworkMetrics(base: number, points = 20): MetricPoint[] {
  const now = Date.now()
  return Array.from({ length: points }, (_, i) => ({
    time: new Date(now - (points - i) * 90_000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    value: Math.max(0, base + (Math.random() - 0.5) * base * 0.4),
  }))
}

export const mockDashboardData: DashboardData = {
  lastRefresh: new Date().toISOString(),

  cluster: {
    name: 'dev-devops-eks-cluster',
    version: '1.29',
    region: 'us-east-2',
    status: 'healthy',
    endpoint: 'https://private.eks.us-east-2.amazonaws.com',
    oidcEnabled: true,
    authMode: 'CONFIG_MAP',
    addons: [
      { name: 'vpc-cni', version: 'v1.18.1-eksbuild.1', status: 'healthy' },
      { name: 'coredns', version: 'v1.11.1-eksbuild.9', status: 'healthy' },
      { name: 'kube-proxy', version: 'v1.29.3-eksbuild.2', status: 'healthy' },
      { name: 'aws-ebs-csi-driver', version: 'v1.30.0-eksbuild.1', status: 'healthy' },
    ],
    nodeGroups: [
      {
        name: 'dev-devops-eks-cluster-on-demand-nodes',
        type: 'ON_DEMAND',
        instanceTypes: ['t3a.medium'],
        desiredSize: 1,
        minSize: 1,
        maxSize: 5,
        currentSize: 2,
        status: 'healthy',
        cpuUtilization: 42,
        memoryUtilization: 58,
        availabilityZones: ['us-east-2a', 'us-east-2b'],
      },
      {
        name: 'dev-devops-eks-cluster-spot-nodes',
        type: 'SPOT',
        instanceTypes: ['c5a.large', 'c5a.xlarge', 'm5a.large', 't3a.large', 't3a.medium'],
        desiredSize: 1,
        minSize: 1,
        maxSize: 10,
        currentSize: 3,
        status: 'healthy',
        cpuUtilization: 29,
        memoryUtilization: 44,
        availabilityZones: ['us-east-2a', 'us-east-2b', 'us-east-2c'],
      },
    ],
  },

  ec2Instances: [
    {
      id: 'i-0a1b2c3d4e5f67890',
      name: 'eks-server-deploy',
      type: 't2.micro',
      state: 'running',
      publicIp: '3.139.45.201',
      privateIp: '10.16.4.87',
      availabilityZone: 'us-east-2a',
      ami: 'ami-0c55b159cbfafe1f0',
      launchTime: new Date(Date.now() - 86_400_000 * 3).toISOString(),
      iamRole: 'ec2-ssm-role',
      volumeSize: 30,
      cpuMetrics: generateMetrics(22, 15),
      networkIn: generateNetworkMetrics(1.2),
      networkOut: generateNetworkMetrics(0.8),
    },
  ],

  argoApplications: [
    {
      name: 'nginx-app',
      namespace: 'production',
      syncStatus: 'Synced',
      healthStatus: 'Healthy',
      repo: 'https://github.com/org/apps',
      targetRevision: 'HEAD',
      lastSync: new Date(Date.now() - 300_000).toISOString(),
      images: ['nginx:1.25'],
      resources: 8,
    },
    {
      name: 'api-service',
      namespace: 'production',
      syncStatus: 'Synced',
      healthStatus: 'Healthy',
      repo: 'https://github.com/org/apps',
      targetRevision: 'v2.1.0',
      lastSync: new Date(Date.now() - 1_800_000).toISOString(),
      images: ['org/api:2.1.0'],
      resources: 12,
    },
    {
      name: 'worker-jobs',
      namespace: 'staging',
      syncStatus: 'OutOfSync',
      healthStatus: 'Progressing',
      repo: 'https://github.com/org/infra',
      targetRevision: 'main',
      lastSync: new Date(Date.now() - 7_200_000).toISOString(),
      images: ['org/worker:latest'],
      resources: 5,
    },
    {
      name: 'monitoring-stack',
      namespace: 'prometheus',
      syncStatus: 'Synced',
      healthStatus: 'Healthy',
      repo: 'https://github.com/org/platform',
      targetRevision: 'HEAD',
      lastSync: new Date(Date.now() - 600_000).toISOString(),
      images: ['prom/prometheus:v2.48.0', 'grafana/grafana:10.2.0'],
      resources: 24,
    },
  ],

  helmReleases: [
    {
      name: 'argocd',
      chart: 'argo-cd',
      version: '5.24.1',
      namespace: 'argocd',
      status: 'deployed',
      revision: 1,
      updated: new Date(Date.now() - 172_800_000).toISOString(),
    },
    {
      name: 'aws-load-balancer-controller',
      chart: 'aws-load-balancer-controller',
      version: '1.4.1',
      namespace: 'aws-loadbalancer-controller',
      status: 'deployed',
      revision: 1,
      updated: new Date(Date.now() - 172_800_000).toISOString(),
    },
    {
      name: 'prometheus',
      chart: 'kube-prometheus-stack',
      version: '62.3.1',
      namespace: 'prometheus',
      status: 'deployed',
      revision: 2,
      updated: new Date(Date.now() - 86_400_000).toISOString(),
    },
  ],

  vpc: {
    id: 'vpc-0a1b2c3d4e5f67890',
    name: 'vpc',
    cidr: '10.16.0.0/16',
    region: 'us-east-2',
    publicSubnets: [
      { id: 'subnet-111', name: 'subnet-public-1', cidr: '10.16.0.0/20', az: 'us-east-2a', availableIPs: 4091 },
      { id: 'subnet-222', name: 'subnet-public-2', cidr: '10.16.16.0/20', az: 'us-east-2b', availableIPs: 4093 },
      { id: 'subnet-333', name: 'subnet-public-3', cidr: '10.16.32.0/20', az: 'us-east-2c', availableIPs: 4094 },
    ],
    privateSubnets: [
      { id: 'subnet-444', name: 'subnet-private-1', cidr: '10.16.128.0/20', az: 'us-east-2a', availableIPs: 4083 },
      { id: 'subnet-555', name: 'subnet-private-2', cidr: '10.16.144.0/20', az: 'us-east-2b', availableIPs: 4090 },
      { id: 'subnet-666', name: 'subnet-private-3', cidr: '10.16.160.0/20', az: 'us-east-2c', availableIPs: 4092 },
    ],
    natGateways: [
      { id: 'nat-0abc123', az: 'us-east-2a', elasticIp: '18.221.34.67', state: 'available' },
    ],
    securityGroups: [
      { id: 'sg-eks001', name: 'eks-sg', description: 'Allow 443 from Jump Server', inboundRules: 1, outboundRules: 1 },
      { id: 'sg-ec2001', name: 'ec2-sg', description: 'Allow SSH from Jump Server', inboundRules: 1, outboundRules: 1 },
    ],
  },

  logs: [
    { id: '1', timestamp: new Date(Date.now() - 12_000).toISOString(), level: 'INFO', source: 'argocd-server', message: 'Successfully synced application nginx-app to revision abc1234' },
    { id: '2', timestamp: new Date(Date.now() - 45_000).toISOString(), level: 'INFO', source: 'aws-lb-controller', message: 'Successfully reconciled TargetGroupBinding default/nginx-app-tgb' },
    { id: '3', timestamp: new Date(Date.now() - 90_000).toISOString(), level: 'WARN', source: 'kube-proxy', message: 'Orphaned endpoint slices found for service worker-jobs, cleaning up' },
    { id: '4', timestamp: new Date(Date.now() - 180_000).toISOString(), level: 'INFO', source: 'cluster-autoscaler', message: 'Scale-up: setting group dev-devops-eks-cluster-spot-nodes size to 3' },
    { id: '5', timestamp: new Date(Date.now() - 300_000).toISOString(), level: 'INFO', source: 'prometheus', message: 'Reload triggered via web handler /api/v1/reload' },
    { id: '6', timestamp: new Date(Date.now() - 600_000).toISOString(), level: 'ERROR', source: 'worker-jobs', message: 'Pod worker-jobs-7d9f8c-xvz2p failed: OOMKilled, restarting (attempt 2/3)' },
    { id: '7', timestamp: new Date(Date.now() - 900_000).toISOString(), level: 'INFO', source: 'coredns', message: 'Serving DNS on :53 tcp/udp' },
    { id: '8', timestamp: new Date(Date.now() - 1_200_000).toISOString(), level: 'INFO', source: 'argocd-repo-server', message: 'git fetch completed in 1.23s for repo https://github.com/org/apps' },
    { id: '9', timestamp: new Date(Date.now() - 1_800_000).toISOString(), level: 'WARN', source: 'aws-ebs-csi', message: 'Volume gp2 is deprecated; consider migrating to gp3' },
    { id: '10', timestamp: new Date(Date.now() - 3_600_000).toISOString(), level: 'INFO', source: 'kube-scheduler', message: 'Successfully assigned monitoring-stack-grafana-xxx to spot node ip-10-16-144-45' },
  ],

  events: [
    { id: 'e1', timestamp: new Date(Date.now() - 5_000).toISOString(), type: 'sync', resource: 'nginx-app', status: 'success', message: 'Synced to abc1234', duration: '4s' },
    { id: 'e2', timestamp: new Date(Date.now() - 120_000).toISOString(), type: 'scale', resource: 'spot-node-group', status: 'success', message: 'Scaled out: 2 → 3 nodes', duration: '78s' },
    { id: 'e3', timestamp: new Date(Date.now() - 300_000).toISOString(), type: 'deploy', resource: 'api-service', status: 'success', message: 'Deployed v2.1.0', duration: '32s' },
    { id: 'e4', timestamp: new Date(Date.now() - 900_000).toISOString(), type: 'alert', resource: 'worker-jobs', status: 'failed', message: 'Pod OOMKilled – memory limit exceeded' },
    { id: 'e5', timestamp: new Date(Date.now() - 1_800_000).toISOString(), type: 'deploy', resource: 'prometheus', status: 'success', message: 'Helm upgrade: kube-prometheus-stack 62.3.1', duration: '145s' },
    { id: 'e6', timestamp: new Date(Date.now() - 3_600_000).toISOString(), type: 'sync', resource: 'monitoring-stack', status: 'success', message: 'Synced 24 resources', duration: '6s' },
  ],
}
