import { useError } from '../../context/useError'
import './ErrorBanner.css'

export function ErrorBanner() {
  const { error, clearError } = useError()

  if (!error) {
    return null
  }

  return (
    <div
      className="error-banner"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <p className="error-banner__message" id="global-error-message">
        <strong>Unable to load data.</strong> {error}
      </p>
      <button
        type="button"
        className="error-banner__dismiss"
        onClick={clearError}
        aria-label="Dismiss error message"
      >
        Dismiss
      </button>
    </div>
  )
}
