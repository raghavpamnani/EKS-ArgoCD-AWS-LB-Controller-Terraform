import { useState, useEffect, useCallback } from 'react'
import { DashboardData } from '../types'
import { mockDashboardData } from '../data/mockData'

function jitter(data: DashboardData): DashboardData {
  const now = Date.now()
  return {
    ...data,
    lastRefresh: new Date().toISOString(),
    cluster: {
      ...data.cluster,
      nodeGroups: data.cluster.nodeGroups.map(ng => ({
        ...ng,
        cpuUtilization: Math.max(5, Math.min(95, ng.cpuUtilization + (Math.random() - 0.5) * 8)),
        memoryUtilization: Math.max(10, Math.min(90, ng.memoryUtilization + (Math.random() - 0.5) * 5)),
      })),
    },
    ec2Instances: data.ec2Instances.map(inst => ({
      ...inst,
      cpuMetrics: [
        ...inst.cpuMetrics.slice(1),
        {
          time: new Date(now).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          value: Math.max(2, Math.min(95, inst.cpuMetrics[inst.cpuMetrics.length - 1].value + (Math.random() - 0.5) * 12)),
        },
      ],
      networkIn: [
        ...inst.networkIn.slice(1),
        {
          time: new Date(now).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          value: Math.max(0, inst.networkIn[inst.networkIn.length - 1].value + (Math.random() - 0.5) * 0.4),
        },
      ],
      networkOut: [
        ...inst.networkOut.slice(1),
        {
          time: new Date(now).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          value: Math.max(0, inst.networkOut[inst.networkOut.length - 1].value + (Math.random() - 0.5) * 0.3),
        },
      ],
    })),
  }
}

export function useDashboard(refreshInterval = 30_000) {
  const [data, setData] = useState<DashboardData>(mockDashboardData)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const refresh = useCallback(() => {
    setIsRefreshing(true)
    // Simulate network delay; swap this for real AWS SDK calls
    setTimeout(() => {
      setData(prev => jitter(prev))
      setIsRefreshing(false)
    }, 600)
  }, [])

  useEffect(() => {
    const id = setInterval(refresh, refreshInterval)
    return () => clearInterval(id)
  }, [refresh, refreshInterval])

  return { data, isRefreshing, refresh }
}
