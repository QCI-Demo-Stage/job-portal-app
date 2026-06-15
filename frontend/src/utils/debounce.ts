export type DebouncedFunction<A extends unknown[]> = ((...args: A) => void) & {
  cancel: () => void
}

/**
 * Lightweight debounce (replaces lodash/debounce to reduce bundle size).
 */
export function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  waitMs: number,
): DebouncedFunction<A> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  const debounced = ((...args: A) => {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId)
    }
    timeoutId = setTimeout(() => {
      timeoutId = undefined
      fn(...args)
    }, waitMs)
  }) as DebouncedFunction<A>

  debounced.cancel = () => {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId)
      timeoutId = undefined
    }
  }

  return debounced
}
