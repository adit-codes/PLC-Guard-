const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000')
  .replace(/\/$/, '')

export async function apiRequest(path, options = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, options)
  } catch (error) {
    const connectionError = new Error(
      `Cannot connect to the PLC-Guard API at ${API_BASE_URL}.`,
    )
    connectionError.cause = error
    throw connectionError
  }

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const apiError = new Error(payload.detail || `API request failed (${response.status}).`)
    apiError.status = response.status
    throw apiError
  }

  return payload
}
