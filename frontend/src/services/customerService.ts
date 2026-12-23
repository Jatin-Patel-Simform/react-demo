import { apiClient } from './apiClient'
import type { Customer, CustomerInput } from '../types'

// Empty optional strings are sent as null so the API stores NULL, not "".
const toPayload = (i: CustomerInput) => ({
  name: i.name,
  email: i.email,
  phone: i.phone.trim() || null,
  address: i.address.trim() || null,
  isActive: i.isActive,
})

export const customerService = {
  list: (search: string) =>
    apiClient.get<Customer[]>('/customers', { params: { search: search || undefined } }).then((r) => r.data),
  get: (id: number) => apiClient.get<Customer>(`/customers/${id}`).then((r) => r.data),
  create: (input: CustomerInput) => apiClient.post<Customer>('/customers', toPayload(input)).then((r) => r.data),
  update: (id: number, input: CustomerInput) =>
    apiClient.put<Customer>(`/customers/${id}`, toPayload(input)).then((r) => r.data),
  remove: (id: number) => apiClient.delete(`/customers/${id}`).then(() => undefined),
}
