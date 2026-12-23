// These mirror the backend DTOs exactly (ServiceDesk.Api/Dtos). Keep them in sync with the API.

export const ORDER_STATUSES = ['Pending', 'InProgress', 'Completed'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export interface User {
  userName: string
  displayName: string
}

export interface LoginInput {
  userName: string
  password: string
}

export interface Customer {
  id: number
  customerCode: string
  name: string
  email: string
  phone: string | null
  address: string | null
  isActive: boolean
  createdAt: string
}

// What the create/edit form sends (CustomerRequest on the server).
export interface CustomerInput {
  name: string
  email: string
  phone: string
  address: string
  isActive: boolean
}

export interface ServiceOrder {
  id: number
  orderNumber: string
  customerId: number
  customerName: string
  customerCode: string
  title: string
  description: string | null
  status: OrderStatus
  createdAt: string
  updatedAt: string
}

export interface CreateServiceOrderInput {
  customerId: number
  title: string
  description: string
}

export interface DashboardSummary {
  totalCustomers: number
  totalServiceOrders: number
  openOrders: number
  completedOrders: number
}

// RFC 7807 error body returned by the API for every failure.
export interface ProblemDetails {
  title?: string
  detail?: string
  status?: number
  errors?: Record<string, string[]>
}
