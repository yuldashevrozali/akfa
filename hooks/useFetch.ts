import { useState, useEffect, useCallback } from 'react'

interface FetchState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

export function useFetch<T>(url: string, deps: unknown[] = []) {
  const [state, setState] = useState<FetchState<T>>({ data: null, loading: true, error: null })

  const fetchData = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const res = await fetch(url)
      const json = await res.json()
      if (json.success) {
        setState({ data: json.data, loading: false, error: null })
      } else {
        setState({ data: null, loading: false, error: json.error })
      }
    } catch {
      setState({ data: null, loading: false, error: 'Server xatosi' })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, ...deps])

  useEffect(() => { fetchData() }, [fetchData])

  return { ...state, refetch: fetchData }
}
