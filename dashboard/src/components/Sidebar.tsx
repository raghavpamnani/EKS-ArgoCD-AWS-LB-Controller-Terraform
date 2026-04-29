import { clsx } from 'clsx'
import { LayoutDashboard, Server, Container, GitBranch, Terminal, Network, Package, type LucideIcon } from 'lucide-react'

export type Page = 'overview' | 'eks' | 'ec2' | 'argocd' | 'logs' | 'network' | 'helm'

interface NavItem {
  id: Page
  label: string
  Icon: LucideIcon
}

const navItems: NavItem[] = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'eks', label: 'EKS Cluster', Icon: Container },
  { id: 'ec2', label: 'EC2 Instances', Icon: Server },
  { id: 'argocd', label: 'ArgoCD', Icon: GitBranch },
  { id: 'helm', label: 'Helm Releases', Icon: Package },
  { id: 'network', label: 'Network / VPC', Icon: Network },
  { id: 'logs', label: 'Logs & Events', Icon: Terminal },
]

interface Props {
  activePage: Page
  onNavigate: (page: Page) => void
}

export function Sidebar({ activePage, onNavigate }: Props) {
  return (
    <aside className="w-52 bg-surface-1 border-r border-surface-3 flex flex-col py-4 flex-shrink-0">
      <nav className="flex flex-col gap-0.5 px-2">
        {navItems.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={clsx(
              'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left w-full',
              activePage === id
                ? 'bg-accent-blue/10 text-accent-blue border border-accent-blue/20'
                : 'text-gray-400 hover:text-white hover:bg-surface-2'
            )}
          >
            <Icon size={15} className="flex-shrink-0" />
            {label}
          </button>
        ))}
      </nav>

      <div className="mt-auto px-4 py-3 border-t border-surface-3">
        <div className="text-xs text-gray-600">env: dev · us-east-2</div>
        <div className="text-xs text-gray-600 font-mono mt-0.5">EKS v1.29</div>
      </div>
    </aside>
  )
}
