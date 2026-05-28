import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setApiErrorReporter } from '../api/errorReporter'
import { ErrorContext } from './errorContext'

export function ErrorProvider({ children }: { children: ReactNode }) {
  const [error, setError] = useState<string | null>(null)

  const showError = useCallback((message: string) => {
    const trimmed = message.trim()
    if (trimmed) {
      setError(trimmed)
    }
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  useEffect(() => {
    setApiErrorReporter(showError)
    return () => setApiErrorReporter(null)
  }, [showError])

  const value = useMemo(
    () => ({ error, showError, clearError }),
    [error, showError, clearError],
  )

  return <ErrorContext.Provider value={value}>{children}</ErrorContext.Provider>
}
