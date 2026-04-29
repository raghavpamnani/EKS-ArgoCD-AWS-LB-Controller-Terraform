import { RefreshCw, Cloud, Bell } from 'lucide-react'
import { clsx } from 'clsx'
import { formatDistanceToNow } from 'date-fns'

interface Props {
  lastRefresh: string
  isRefreshing: boolean
  onRefresh: () => void
  region: string
}

export function Header({ lastRefresh, isRefreshing, onRefresh, region }: Props) {
  return (
    <header className="h-14 bg-surface-1 border-b border-surface-3 flex items-center px-6 gap-4 flex-shrink-0">
      <div className="flex items-center gap-2.5 mr-auto">
        <Cloud size={20} className="text-accent-blue" />
        <span className="font-semibold text-white tracking-tight">AWS DevOps Dashboard</span>
        <span className="text-xs text-gray-500 font-mono bg-surface-2 px-2 py-0.5 rounded">{region}</span>
      </div>

      <span className="text-xs text-gray-500">
        Updated {formatDistanceToNow(new Date(lastRefresh), { addSuffix: true })}
      </span>

      <button
        onClick={onRefresh}
        disabled={isRefreshing}
        className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white bg-surface-2 hover:bg-surface-3 px-3 py-1.5 rounded-md transition-colors"
      >
        <RefreshCw size={12} className={clsx(isRefreshing && 'animate-spin')} />
        Refresh
      </button>

      <button className="relative text-gray-400 hover:text-white transition-colors">
        <Bell size={16} />
        <span className="absolute -top-1 -right-1 w-2 h-2 bg-accent-red rounded-full" />
      </button>
    </header>
  )
}
