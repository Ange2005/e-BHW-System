import { useCallback, useEffect, useState } from 'react'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
export const getToken = () => localStorage.getItem('bhw.token')
export const setToken = (t) => (t ? localStorage.setItem('bhw.token', t) : localStorage.removeItem('bhw.token'))

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken()
  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the server. Is the backend running on ' + BASE + '?')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}

// ?a=1&b=2 — skips empty values
export const qs = (obj) => {
  const p = new URLSearchParams(Object.entries(obj).filter(([, v]) => v))
  return p.size ? `?${p}` : ''
}

export function useFetch(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const reload = useCallback(() => api(path).then((d) => { setData(d); setError('') }).catch((e) => setError(e.message)), [path])
  useEffect(() => { reload() }, [reload])
  return { data, error, reload }
}
