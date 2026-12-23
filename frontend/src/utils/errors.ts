import axios from 'axios'
import type { ProblemDetails } from '../types'

// Turns any thrown value into a message that is safe and useful to show the user.
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError<ProblemDetails>(err)) {
    if (!err.response) return 'Cannot reach the server. Check your connection and try again.'
    const data = err.response.data
    if (data?.errors) return 'Please correct the highlighted fields.'
    // Prefer the server's own message (e.g. login says "Invalid username or password.").
    if (data?.detail ?? data?.title) return (data.detail ?? data.title) as string
    if (err.response.status === 401) return 'Your session has expired. Please sign in again.'
    return `Request failed (status ${err.response.status}).`
  }
  return 'Something went wrong. Please try again.'
}

// ASP.NET validation errors look like { errors: { Name: ["..."] } }. Convert to { name: "..." }.
export function getFieldErrors(err: unknown): Record<string, string> {
  const result: Record<string, string> = {}
  if (axios.isAxiosError<ProblemDetails>(err) && err.response?.data?.errors) {
    for (const [key, messages] of Object.entries(err.response.data.errors)) {
      const field = key.charAt(0).toLowerCase() + key.slice(1)
      result[field] = messages[0]
    }
  }
  return result
}

