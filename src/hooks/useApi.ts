import { useState, useEffect, useCallback, useRef } from 'react'
import { AxiosError } from 'axios'
import api from '@/lib/api'
import toast from 'react-hot-toast'

// Backend envelope shapes:
// Regular:   { success, message, data: T }
// Paginated: { success, data: T[], meta: { page, per_page, total, total_pages } }

export interface Meta {
  page: number
  per_page: number
  total: number
  total_pages: number
}

export function useQuery<T>(url: string, deps: unknown[] = []) {
  const [data, setData]       = useState<T | null>(null)
  const [meta, setMeta]       = useState<Meta | null>(null)
  const [loading, setLoading] = useState(!!url)   // false immediately if no url
  const [error, setError]     = useState<string | null>(null)
  const urlRef = useRef(url)
  urlRef.current = url

  const fetch = useCallback(async () => {
    if (!urlRef.current) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await api.get(urlRef.current)
      // Envelope: res.data = { success, message?, data, meta? }
      const envelope = res.data
      const payload  = envelope.data   // the actual data

      setData(payload as T)
      setMeta(envelope.meta ?? null)   // present on paginated responses only
    } catch (err) {
      const e = err as AxiosError<{ error: string }>
      const msg = e.response?.data?.error || 'Something went wrong'
      setError(msg)
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, ...deps])

  useEffect(() => { fetch() }, [fetch])

  return { data, meta, loading, error, refetch: fetch }
}

export function useMutation<T, P = unknown>(
  method: 'post' | 'put' | 'patch' | 'delete',
  url: string
) {
  const [loading, setLoading] = useState(false)

  const mutate = async (payload?: P): Promise<T> => {
    setLoading(true)
    try {
      const res = method === 'delete'
        ? await api.delete(url)
        : await api[method]<{ data: T }>(url, payload)
      // res.data = { success, message, data }
      return (res.data as { data: T }).data
    } catch (err) {
      const e = err as AxiosError<{ error: string }>
      const msg = e.response?.data?.error || 'Request failed'
      toast.error(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { mutate, loading }
}
