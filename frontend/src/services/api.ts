import { parseAnalysisResponse, validateAnalysisInput } from '../features/assistant/contract.ts'
import type { AnalysisRequest, AnalysisResponse } from '../features/assistant/contract.ts'

const API_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8000'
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

export class AnalysisApiError extends Error {
  readonly kind: 'timeout' | 'unavailable' | 'invalid-response' | 'http' | 'cancelled' | 'validation'
  readonly status?: number
  constructor(message: string, kind: AnalysisApiError['kind'], status?: number) {
    super(message)
    this.name = 'AnalysisApiError'
    this.kind = kind
    this.status = status
  }
}

const HTTP_ERRORS: Record<number, string> = {
  408: 'The backend timed out while receiving your request. Try again.',
  413: 'The request is too large. Shorten the code or question.',
  422: 'The backend rejected the input. Check the code, question, and selected action.',
  429: 'Too many analysis requests. Wait a minute before trying again.',
  502: 'The analysis provider returned an invalid or incomplete response. Try again later.',
  503: 'The analysis service is unavailable or not configured. Confirm the backend is running; offline demo mode requires no account.',
  504: 'The analysis provider timed out. Try again later or use a smaller example.',
}

export async function analyzeCode(input: AnalysisRequest, options: { signal?: AbortSignal; timeoutMs?: number } = {}): Promise<AnalysisResponse> {
  const errors = validateAnalysisInput(input)
  if (Object.keys(errors).length) throw new AnalysisApiError(Object.values(errors).join(' '), 'validation')
  const controller = new AbortController()
  let timedOut = false
  const abort = () => controller.abort()
  options.signal?.addEventListener('abort', abort, { once: true })
  if (options.signal?.aborted) controller.abort()
  // Backend permits up to 60 seconds plus a five-second request-body deadline.
  const timer = globalThis.setTimeout(() => { timedOut = true; controller.abort() }, options.timeoutMs ?? 70_000)
  try {
    const response = await fetch(`${API_BASE_URL}/api/code/analyze`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input), signal: controller.signal, cache: 'no-store', credentials: 'omit',
    })
    if (!response.ok) throw new AnalysisApiError(HTTP_ERRORS[response.status] ?? 'The backend could not complete this request. Try again later.', 'http', response.status)
    try {
      return parseAnalysisResponse(await response.json(), input.action)
    } catch {
      if (controller.signal.aborted) throw new Error('Request aborted')
      throw new AnalysisApiError('The backend returned an unexpected response. No analysis could be displayed safely.', 'invalid-response')
    }
  } catch (error) {
    if (timedOut) throw new AnalysisApiError('The request timed out. Confirm the backend is available, then try again.', 'timeout')
    if (controller.signal.aborted) throw new AnalysisApiError('Analysis request cancelled.', 'cancelled')
    if (error instanceof AnalysisApiError) throw error
    throw new AnalysisApiError('Cannot reach the backend. Start FastAPI on port 8000 and check the backend connection indicator. Also check the API URL and local CORS configuration.', 'unavailable')
  } finally {
    globalThis.clearTimeout(timer)
    options.signal?.removeEventListener('abort', abort)
  }
}
