import { analyzeCode, AnalysisApiError } from '../../services/api.ts'
import { validateAnalysisInput } from './contract.ts'
import type { AnalysisAction, AnalysisRequest, AnalysisResponse, InputErrors } from './contract.ts'

export const STARTER_CODE = `#include <iostream>
#include <vector>

int main() {
    const std::vector<int> values = {5, -2, 0, 5, 1};
    int total = 0;
    for (int value : values) {
        total += value;
    }
    std::cout << "Sum: " << total << '\\n';
    return 0;
}`

export interface AssistantState {
  code: string
  question: string
  action: AnalysisAction
  pending: boolean
  errors: InputErrors
  error: string | null
  result: { response: AnalysisResponse; submitted: AnalysisRequest } | null
}

/** Small observable state model makes concurrency/cancellation testable without a DOM library. */
export class AssistantController {
  private state: AssistantState = { code: STARTER_CODE, question: '', action: 'explain', pending: false, errors: {}, error: null, result: null }
  private listeners = new Set<() => void>()
  private request: AbortController | null = null
  private readonly analyze: typeof analyzeCode
  constructor(analyze: typeof analyzeCode = analyzeCode) { this.analyze = analyze }
  getSnapshot = () => this.state
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener) } }
  private update(values: Partial<AssistantState>) {
    this.state = { ...this.state, ...values }
    this.listeners.forEach(listener => listener())
  }
  edit(values: Partial<Pick<AssistantState, 'code' | 'question' | 'action'>>) {
    if (!this.state.pending) this.update({ ...values, errors: {}, error: null })
  }
  cancel() {
    this.request?.abort()
    this.request = null
    if (this.state.pending) this.update({ pending: false })
  }
  async submit() {
    if (this.state.pending) return
    const submitted: AnalysisRequest = { code: this.state.code, action: this.state.action, question: this.state.question.trim() ? this.state.question : null }
    const errors = validateAnalysisInput(submitted)
    if (Object.keys(errors).length) { this.update({ errors, error: 'Please correct the highlighted input.', result: null }); return }
    const controller = new AbortController()
    this.request = controller
    this.update({ pending: true, errors: {}, error: null, result: null })
    try {
      const response = await this.analyze(submitted, { signal: controller.signal })
      if (this.request === controller) this.update({ result: { response, submitted } })
    } catch (error) {
      if (this.request === controller) this.update({ error: error instanceof AnalysisApiError ? error.message : 'Analysis could not be completed. Please try again.' })
    } finally {
      if (this.request === controller) { this.request = null; this.update({ pending: false }) }
    }
  }
}
