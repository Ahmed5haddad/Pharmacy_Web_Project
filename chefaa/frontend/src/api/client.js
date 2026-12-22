const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'
export const TOKEN_KEY = 'token'

export async function request(path, { method = 'GET', body, blob = false } = {}) {
  const token = localStorage.getItem(TOKEN_KEY)
    const isForm = body instanceof FormData
    let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
          ...(body && !isForm && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
        body: isForm ? body : body && JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the server. Check your connection.')
  }
  if (!res.ok) {
    // an expired token logs the user out (AuthContext listens)
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth:expired'))
    const data = await res.json().catch(() => ({}))
    throw Object.assign(new Error(data.message || `Request failed (${res.status}).`), { status: res.status })
  }
  if (res.status === 204) return null
  return blob ? res.blob() : res.json()
}

export const query = (params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null))
  return q.size ? `?${q}` : ''
}
