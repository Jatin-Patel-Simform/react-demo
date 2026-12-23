import { apiClient } from './apiClient'
import type { DashboardSummary } from '../types'

export const dashboardService = {
  summary: () => apiClient.get<DashboardSummary>('/dashboard/summary').then((r) => r.data),
}
