const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8000'
).replace(/\/+$/, '')

export async function checkHealth(signal: AbortSignal): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    signal,
    cache: 'no-store',
  })
  if (!response.ok) throw new Error('Health request failed')

  const data: unknown = await response.json()
  if (
    typeof data !== 'object' || data === null ||
    !('status' in data) || data.status !== 'ok'
  ) {
    throw new Error('Unexpected health response')
  }
}
