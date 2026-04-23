import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { MetricPoint } from '../types'

interface Props {
  data: MetricPoint[]
  color?: string
  unit?: string
  height?: number
  showGrid?: boolean
}

export function MetricChart({ data, color = '#3b82f6', unit = '%', height = 80, showGrid = false }: Props) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#1e2536" vertical={false} />}
        <defs>
          <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#4b5563' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 9, fill: '#4b5563' }} tickLine={false} axisLine={false} domain={[0, 'dataMax + 10']} />
        <Tooltip
          contentStyle={{ background: '#161b27', border: '1px solid #252d3d', borderRadius: '6px', fontSize: '11px' }}
          labelStyle={{ color: '#9ca3af' }}
          itemStyle={{ color: color }}
          formatter={(v: number) => [`${v.toFixed(1)}${unit}`, '']}
        />
        <Area type="monotone" dataKey="value" stroke={color} strokeWidth={1.5} fill={`url(#grad-${color.replace('#', '')})`} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
