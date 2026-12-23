import axios from 'axios'

// One configured Axios instance for the whole app (like a typed HttpClient).
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  withCredentials: true, // send the HttpOnly auth cookie
})

// If ANY request comes back 401 (not logged in / session expired), go to the login page.
// /auth/* calls are skipped: a 401 from login simply means "wrong password".
apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && !error.config?.url?.startsWith('/auth/')) {
      window.location.href = '/login?expired=1'
    }
    return Promise.reject(error)
  },
)
