import { createContext } from 'react'

export type ErrorContextValue = {
  error: string | null
  showError: (message: string) => void
  clearError: () => void
}

export const ErrorContext = createContext<ErrorContextValue | null>(null)
