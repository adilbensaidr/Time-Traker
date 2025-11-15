export async function postJson(path, body) {
  const token = localStorage.getItem('token')
  return fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': token ? `Bearer ${token}` : '' },
    body: JSON.stringify(body)
  })
}

export async function getWithAuth(path) {
  const token = localStorage.getItem('token')
  return fetch(path, {
    method: 'GET',
    headers: { 'Authorization': token ? `Bearer ${token}` : '' }
  })
}

export async function patchJson(path, body) {
  const token = localStorage.getItem('token')
  return fetch(path, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'Authorization': token ? `Bearer ${token}` : '' },
    body: JSON.stringify(body)
  })
}

export async function deleteWithAuth(path) {
  const token = localStorage.getItem('token')
  return fetch(path, {
    method: 'DELETE',
    headers: { 'Authorization': token ? `Bearer ${token}` : '' }
  })
}

export function buildQuery(params = {}) {
  const keys = Object.keys(params).filter(k => params[k] !== undefined && params[k] !== null && params[k] !== '')
  if (!keys.length) return ''
  return '?' + keys.map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&')
}

// simple JWT decode (no verification) to read payload on client
export function decodeJwt(token) {
  if (!token) return null
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const payload = parts[1]
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decodeURIComponent(escape(json)))
  } catch (err) {
    console.error('Failed to decode JWT', err)
    return null
  }
}
