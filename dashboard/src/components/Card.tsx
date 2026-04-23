import { clsx } from 'clsx'

interface Props {
  title?: string
  subtitle?: string
  children: React.ReactNode
  className?: string
  headerRight?: React.ReactNode
}

export function Card({ title, subtitle, children, className, headerRight }: Props) {
  return (
    <div className={clsx('bg-surface-1 border border-surface-3 rounded-xl overflow-hidden', className)}>
      {(title || headerRight) && (
        <div className="flex items-center justify-between px-4 py-3 border-b border-surface-3">
          <div>
            {title && <h3 className="text-sm font-semibold text-white">{title}</h3>}
            {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          {headerRight && <div className="flex-shrink-0">{headerRight}</div>}
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  )
}
