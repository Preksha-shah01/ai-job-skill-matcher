export async function api(path, method = 'GET', data) {
  const file = data instanceof File
  const response = await fetch('/api/' + path, {
    method,
    headers: data ? { 'Content-Type': file ? (data.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'text/plain') : 'application/json' } : {},
    body: file ? data : JSON.stringify(data)
  })
  const body = await response.json().catch(() => null)
  if (!response.ok || !body) {
    if (response.status === 401 && !['me','login'].includes(path)) window.location.replace('/login')
    if (response.status === 401 && path === 'me' && method === 'GET') return null
    if (response.status === 401 && method === 'PUT') window.location.replace('/login')
    throw Error(body?.error || 'Could not reach the API. Please retry.')
  }
  return body
}
