import axios, { type AxiosError } from 'axios'

const defaultBaseUrl =
  typeof import.meta.env.VITE_API_BASE_URL === 'string' &&
  import.meta.env.VITE_API_BASE_URL.length > 0
    ? import.meta.env.VITE_API_BASE_URL
    : '/api/v1'

export const apiClient = axios.create({
  baseURL: defaultBaseUrl,
  timeout: 120_000,
  headers: { Accept: 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export class ApiError extends Error {
  readonly status?: number
  readonly details?: unknown

  constructor(message: string, status?: number, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const ax = error as AxiosError<{ message?: string; error?: string }>
    const status = ax.response?.status
    const body = ax.response?.data
    const msg =
      (typeof body === 'object' &&
      body &&
      'message' in body &&
      typeof body.message === 'string'
        ? body.message
        : null) ??
      (typeof body === 'object' &&
      body &&
      'error' in body &&
      typeof body.error === 'string'
        ? body.error
        : null) ??
      ax.message ??
      'Request failed'
    return new ApiError(msg, status, body)
  }
  if (error instanceof Error) {
    return new ApiError(error.message)
  }
  return new ApiError('Unexpected error.')
}
