import { useState } from 'react'
import { Header } from './components/Header'
import { Sidebar, Page } from './components/Sidebar'
import { OverviewPage } from './components/OverviewPage'
import { EKSPage } from './components/EKSPage'
import { EC2Page } from './components/EC2Page'
import { ArgoCDPage } from './components/ArgoCDPage'
import { HelmPage } from './components/HelmPage'
import { NetworkPage } from './components/NetworkPage'
import { LogsPage } from './components/LogsPage'
import { useDashboard } from './hooks/useDashboard'

const pageTitles: Record<Page, string> = {
  overview: 'Overview',
  eks: 'EKS Cluster',
  ec2: 'EC2 Instances',
  argocd: 'ArgoCD Applications',
  helm: 'Helm Releases',
  network: 'Network / VPC',
  logs: 'Logs & Events',
}

export default function App() {
  const [activePage, setActivePage] = useState<Page>('overview')
  const { data, isRefreshing, refresh } = useDashboard(30_000)

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-surface">
      <Header
        lastRefresh={data.lastRefresh}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
        region={data.cluster.region}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar activePage={activePage} onNavigate={setActivePage} />

        <main className="flex-1 overflow-y-auto">
          <div className="px-6 py-5 max-w-7xl mx-auto">
            <div className="mb-5">
              <h1 className="text-lg font-semibold text-white">{pageTitles[activePage]}</h1>
              <p className="text-xs text-gray-500 mt-0.5">
                {activePage === 'overview' && `${data.cluster.name} · env: dev`}
                {activePage === 'eks' && `${data.cluster.nodeGroups.reduce((s, ng) => s + ng.currentSize, 0)} nodes · ${data.cluster.region}`}
                {activePage === 'ec2' && `${data.ec2Instances.length} instance(s) · us-east-2a`}
                {activePage === 'argocd' && `${data.argoApplications.length} applications managed`}
                {activePage === 'helm' && `${data.helmReleases.length} releases deployed via Terraform`}
                {activePage === 'network' && `VPC ${data.vpc.id} · ${data.vpc.cidr}`}
                {activePage === 'logs' && `${data.logs.length} recent log entries`}
              </p>
            </div>

            {activePage === 'overview' && <OverviewPage data={data} />}
            {activePage === 'eks' && <EKSPage cluster={data.cluster} />}
            {activePage === 'ec2' && <EC2Page instances={data.ec2Instances} />}
            {activePage === 'argocd' && <ArgoCDPage applications={data.argoApplications} />}
            {activePage === 'helm' && <HelmPage releases={data.helmReleases} />}
            {activePage === 'network' && <NetworkPage vpc={data.vpc} />}
            {activePage === 'logs' && <LogsPage logs={data.logs} events={data.events} />}
          </div>
        </main>
      </div>
    </div>
  )
}
