import { useEffect, useState, type DependencyList } from 'react'
import { getErrorMessage } from '../utils/errors'

// A custom hook = a normal function that uses other hooks, so several pages can share the same logic.
// It loads data and returns { data, loading, error, reload }. It runs again whenever `deps` change.
export function useFetch<T>(fetcher: () => Promise<T>, deps: DependencyList) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0) // bump this number to force a reload

  useEffect(() => {
    let ignore = false // cleanup flag: ignore a slow, outdated response (e.g. after typing more in a search box)
    setLoading(true)
    setError(null)
    fetcher()
      .then((result) => {
        if (!ignore) setData(result)
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller lists the dependencies explicitly
  }, [...deps, reloadCount])

  return { data, loading, error, reload: () => setReloadCount((n) => n + 1) }
}
