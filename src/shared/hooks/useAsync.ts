import { useEffect, useState } from 'react'

export type AsyncState<T> =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly error: Error }
  | { readonly status: 'success'; readonly data: T }

export interface UseAsyncResult<T> {
  readonly state: AsyncState<T>
  readonly retry: () => void
}

// `load` must keep its identity between renders: a new one loads again.
export function useAsync<T>(load: () => Promise<T>): UseAsyncResult<T> {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let stale = false
    load().then(
      (data) => {
        if (!stale) setState({ status: 'success', data })
      },
      (reason: unknown) => {
        if (stale) return
        const error = reason instanceof Error ? reason : new Error(String(reason))
        setState({ status: 'error', error })
      },
    )
    return () => {
      stale = true
    }
  }, [load, attempt])

  function retry() {
    setState({ status: 'loading' })
    setAttempt((current) => current + 1)
  }

  return { state, retry }
}
