/** Optional hook for surfacing API failures in the global ErrorBanner. */
let reportApiErrorFn: ((message: string) => void) | null = null

export function setApiErrorReporter(fn: ((message: string) => void) | null): void {
  reportApiErrorFn = fn
}

export function reportApiError(message: string): void {
  reportApiErrorFn?.(message)
}
