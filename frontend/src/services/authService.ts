import { apiClient } from './apiClient'
import type { LoginInput, User } from '../types'

export const authService = {
  login: (input: LoginInput) => apiClient.post<User>('/auth/login', input).then((r) => r.data),
  logout: () => apiClient.post('/auth/logout').then(() => undefined),
  me: () => apiClient.get<User>('/auth/me').then((r) => r.data),
}
