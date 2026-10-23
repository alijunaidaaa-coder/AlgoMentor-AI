export type AnalysisAction = 'explain' | 'debug' | 'improve'
export const ACTIONS: AnalysisAction[] = ['explain', 'debug', 'improve']
export interface AnalysisRequest { code: string; action: AnalysisAction; question?: string | null }
export interface AnalysisResponse {
  explanation: string
  suspected_issues: string[]
  suggested_improvements: string[]
  complexity_notes: string | null
  action: AnalysisAction
  mode: 'demo' | 'nebius' | 'gemini'
  is_demo: boolean
  notice: string
}
export interface InputErrors { code?: string; question?: string; action?: string }

export const characterCount = (text: string) => Array.from(text).length

export function validateAnalysisInput(input: AnalysisRequest): InputErrors {
  const errors: InputErrors = {}
  if (!input.code.trim()) errors.code = 'Enter some C++ code before submitting.'
  else if (characterCount(input.code) > 20_000) errors.code = 'Code must be at most 20,000 characters.'
  if (input.question && characterCount(input.question) > 2_000) errors.question = 'Question must be at most 2,000 characters.'
  if (!ACTIONS.includes(input.action)) errors.action = 'Choose Explain, Debug, or Improve.'
  if (Object.keys(errors).length === 0 && new TextEncoder().encode(JSON.stringify(input)).length > 64_000) {
    errors.code = 'This request exceeds the backend’s 64,000-byte limit. Shorten the code or question, especially text with many Unicode characters.'
  }
  return errors
}

const isText = (value: unknown, limit: number): value is string => typeof value === 'string' && Boolean(value.trim()) && characterCount(value) <= limit
const isNotes = (value: unknown): value is string[] => Array.isArray(value) && value.length <= 10 && value.every(item => isText(item, 1000))

/** Validate untrusted JSON before it reaches the result view, including demo metadata. */
export function parseAnalysisResponse(value: unknown, action: AnalysisAction): AnalysisResponse {
  if (typeof value !== 'object' || value === null) throw new Error('Invalid analysis response')
  const data = value as Record<string, unknown>
  if (
    !isText(data.explanation, 6000) || !isNotes(data.suspected_issues) || !isNotes(data.suggested_improvements) ||
    !(data.complexity_notes === null || isText(data.complexity_notes, 2000)) ||
    data.action !== action || !['demo', 'nebius', 'gemini'].includes(String(data.mode)) ||
    typeof data.is_demo !== 'boolean' || data.is_demo !== (data.mode === 'demo') || !isText(data.notice, 2000)
  ) throw new Error('Invalid analysis response')
  return data as unknown as AnalysisResponse
}
