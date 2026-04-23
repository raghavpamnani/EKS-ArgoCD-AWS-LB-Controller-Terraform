import { useState } from 'react'
import { Terminal, Filter, AlertTriangle, Info, Bug, AlertCircle } from 'lucide-react'
import { LogEntry, PipelineEvent } from '../types'
import { Card } from './Card'
import { StatusBadge } from './StatusBadge'
import { clsx } from 'clsx'
import { formatDistanceToNow } from 'date-fns'

interface Props {
  logs: LogEntry[]
  events: PipelineEvent[]
}

type LevelFilter = 'ALL' | 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'

const levelConfig = {
  INFO: { color: 'text-accent-blue', bg: 'bg-accent-blue/10', Icon: Info },
  WARN: { color: 'text-accent-yellow', bg: 'bg-accent-yellow/10', Icon: AlertTriangle },
  ERROR: { color: 'text-accent-red', bg: 'bg-accent-red/10', Icon: AlertCircle },
  DEBUG: { color: 'text-gray-500', bg: 'bg-gray-500/10', Icon: Bug },
}

export function LogsPage({ logs, events }: Props) {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('ALL')
  const [sourceFilter, setSourceFilter] = useState('')

  const filtered = logs.filter(l => {
    if (levelFilter !== 'ALL' && l.level !== levelFilter) return false
    if (sourceFilter && !l.source.includes(sourceFilter)) return false
    return true
  })

  return (
    <div className="space-y-6">
      {/* Pipeline Events */}
      <Card title="Pipeline Events" subtitle="Recent deploys, syncs and alerts">
        <div className="space-y-0">
          {events.map((evt, idx) => {
            const typeColors: Record<string, string> = {
              deploy: 'text-accent-blue bg-accent-blue/10 border-accent-blue/20',
              sync: 'text-accent-green bg-accent-green/10 border-accent-green/20',
              rollback: 'text-accent-orange bg-accent-orange/10 border-accent-orange/20',
              scale: 'text-accent-purple bg-accent-purple/10 border-accent-purple/20',
              alert: 'text-accent-red bg-accent-red/10 border-accent-red/20',
            }
            return (
              <div key={evt.id} className={clsx('flex items-center gap-3 py-2.5', idx < events.length - 1 && 'border-b border-surface-2')}>
                <span className={clsx('text-xs font-mono px-1.5 py-0.5 rounded border uppercase font-semibold flex-shrink-0 w-16 text-center', typeColors[evt.type])}>
                  {evt.type}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-white font-medium">{evt.resource}</div>
                  <div className="text-xs text-gray-500 truncate">{evt.message}</div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {evt.duration && <span className="text-xs font-mono text-gray-600">{evt.duration}</span>}
                  <StatusBadge status={evt.status} />
                  <span className="text-xs text-gray-600 w-20 text-right">{formatDistanceToNow(new Date(evt.timestamp), { addSuffix: true })}</span>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Log viewer */}
      <Card
        title="Application Logs"
        subtitle={`${filtered.length} entries`}
        headerRight={
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Filter by source…"
              value={sourceFilter}
              onChange={e => setSourceFilter(e.target.value)}
              className="text-xs bg-surface-3 border border-surface-3 rounded-md px-2 py-1 text-gray-300 w-36 placeholder:text-gray-600 focus:outline-none focus:border-accent-blue/50"
            />
            <div className="flex items-center gap-1">
              {(['ALL', 'INFO', 'WARN', 'ERROR'] as LevelFilter[]).map(level => (
                <button
                  key={level}
                  onClick={() => setLevelFilter(level)}
                  className={clsx(
                    'text-xs px-2 py-1 rounded-md transition-colors',
                    levelFilter === level ? 'bg-accent-blue/20 text-accent-blue' : 'text-gray-500 hover:text-white hover:bg-surface-3'
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
            <Filter size={13} className="text-gray-500" />
          </div>
        }
      >
        <div className="font-mono text-xs space-y-0 bg-surface-DEFAULT rounded-lg overflow-hidden border border-surface-3">
          {filtered.map(entry => {
            const cfg = levelConfig[entry.level]
            return (
              <div key={entry.id} className="flex items-start gap-3 px-3 py-1.5 hover:bg-surface-2 transition-colors border-b border-surface-3/50 last:border-0">
                <span className="text-gray-600 flex-shrink-0 w-16">
                  {new Date(entry.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
                <span className={clsx('flex-shrink-0 w-5 flex items-center justify-center', cfg.color)}>
                  <cfg.Icon size={11} />
                </span>
                <span className={clsx('flex-shrink-0 w-12 text-center text-xs font-semibold rounded px-1', cfg.color, cfg.bg)}>
                  {entry.level}
                </span>
                <span className="text-accent-cyan flex-shrink-0 w-36 truncate">{entry.source}</span>
                <span className="text-gray-300 flex-1 break-all">{entry.message}</span>
              </div>
            )
          })}
          {filtered.length === 0 && (
            <div className="flex items-center justify-center gap-2 py-8 text-gray-600">
              <Terminal size={14} />
              No log entries match the current filter.
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
