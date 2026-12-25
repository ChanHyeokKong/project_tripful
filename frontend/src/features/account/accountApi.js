export function submitAccount(endpoint, payload) {
  return fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function getProfile(signal) {
  const response = await fetch('/api/auth/session', { signal, cache: 'no-store' })
  return response.ok ? response.json() : null
}

export function endSession() {
  return submitAccount('/api/auth/logout', {})
}
