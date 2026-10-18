import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { FormEvent } from 'react'
import { ACTIONS, characterCount } from './contract.ts'
import { AssistantController } from './controller.ts'
import type { AssistantState } from './controller.ts'
import AnalysisResult from './AnalysisResult.tsx'
import './assistant.css'

export function AssistantView({ state, controller }: { state: AssistantState; controller: AssistantController }) {
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void controller.submit() }
  return <section id="assistant" className="assistant-page" aria-labelledby="assistant-title">
    <a className="assistant-back" href="#workspace">← Back to workspace</a>
    <p className="eyebrow">C++ LEARNING WORKSPACE</p>
    <h1 id="assistant-title" tabIndex={-1}>C++ AI Assistant</h1>
    <p className="lesson-intro">Explain a C++ example, investigate a bug, or explore improvements. Your code is reviewed as text and is never run.</p>
    <div className="analysis-notice"><strong>Offline demo is the backend default.</strong><p>Each response identifies its mode. Demo responses are canned demonstrations, not real analysis. If the backend is configured for live analysis, submitted code and questions are sent to the AI provider. Keep credentials and private data out of submissions.</p></div>
    <form className="assistant-form" onSubmit={submit} noValidate aria-busy={state.pending}>
      <fieldset disabled={state.pending}>
        <legend>Choose an action</legend>
        <div className="action-options">{ACTIONS.map(action => <label key={action}><input type="radio" name="analysis-action" value={action} checked={state.action === action} onChange={() => controller.edit({ action })} />{action[0].toUpperCase() + action.slice(1)}</label>)}</div>
        {state.errors.action && <p className="assistant-error">{state.errors.action}</p>}
        <label className="field-label" htmlFor="assistant-code">C++ source code</label>
        <textarea id="assistant-code" className="code-editor" rows={15} value={state.code} onChange={event => controller.edit({ code: event.target.value })} aria-invalid={Boolean(state.errors.code)} aria-describedby={`code-help${state.errors.code ? ' code-error' : ''}`} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
        <p id="code-help" className="lesson-note">{characterCount(state.code).toLocaleString('en-US')} / 20,000 characters. Use Tab to move to the next control.</p>
        {state.errors.code && <p id="code-error" className="assistant-error">{state.errors.code}</p>}
        <label className="field-label" htmlFor="assistant-question">Optional question</label>
        <textarea id="assistant-question" rows={3} value={state.question} onChange={event => controller.edit({ question: event.target.value })} aria-invalid={Boolean(state.errors.question)} aria-describedby={`question-help${state.errors.question ? ' question-error' : ''}`} placeholder="For example: Why does the loop visit every value?" />
        <p id="question-help" className="lesson-note">{characterCount(state.question).toLocaleString('en-US')} / 2,000 characters.</p>
        {state.errors.question && <p id="question-error" className="assistant-error">{state.errors.question}</p>}
        <button className="assistant-submit" type="submit" disabled={state.pending}>{state.pending ? 'Analyzing…' : `Submit for ${state.action}`}</button>
      </fieldset>
    </form>
    {state.pending && <p className="assistant-loading" role="status">Waiting for the backend. Please keep this page open; the request may take up to 70 seconds. Duplicate submissions are disabled.</p>}
    {state.error && <p className="assistant-error assistant-error-panel" role="alert" tabIndex={-1}>{state.error} Your inputs are preserved.</p>}
    {state.result ? <AnalysisResult result={state.result} /> : !state.pending && !state.error && <p className="assistant-empty">Choose an action and submit your example to see a structured response here.</p>}
  </section>
}

export default function AssistantPage() {
  const [controller] = useState(() => new AssistantController())
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  const container = useRef<HTMLDivElement>(null)
  const wasPending = useRef(false)
  useEffect(() => () => controller.cancel(), [controller])
  useEffect(() => { container.current?.querySelector<HTMLElement>('#assistant-title')?.focus() }, [])
  useEffect(() => {
    if (wasPending.current && !state.pending && (state.result || state.error)) {
      container.current?.querySelector<HTMLElement>(state.error ? '[role="alert"]' : '#analysis-result-title')?.focus()
    }
    wasPending.current = state.pending
  }, [state.pending, state.result, state.error])
  return <div ref={container}><AssistantView state={state} controller={controller} /></div>
}
