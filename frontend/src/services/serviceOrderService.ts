import { apiClient } from './apiClient'
import type { CreateServiceOrderInput, OrderStatus, ServiceOrder } from '../types'

export const serviceOrderService = {
  list: (filters: { search?: string; status?: OrderStatus | ''; customerId?: number }) =>
    apiClient
      .get<ServiceOrder[]>('/service-orders', {
        params: { search: filters.search || undefined, status: filters.status || undefined, customerId: filters.customerId },
      })
      .then((r) => r.data),
  get: (id: number) => apiClient.get<ServiceOrder>(`/service-orders/${id}`).then((r) => r.data),
  create: (input: CreateServiceOrderInput) =>
    apiClient.post<ServiceOrder>('/service-orders', { ...input, description: input.description.trim() || null }).then((r) => r.data),
  updateStatus: (id: number, status: OrderStatus) =>
    apiClient.patch<ServiceOrder>(`/service-orders/${id}/status`, { status }).then((r) => r.data),
}
