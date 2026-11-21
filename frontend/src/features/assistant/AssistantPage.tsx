import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { FormEvent } from 'react'
import { ACTIONS, characterCount } from './contract.ts'
import { AssistantController, STARTER_CODE } from './controller.ts'
import type { AssistantState } from './controller.ts'
import type { AnalysisAction } from './contract.ts'
import AnalysisResult from './AnalysisResult.tsx'
import { clearHandoff, peekHandoff } from '../../app/handoff.ts'
import { setProviderMode } from '../../app/providerStore.ts'
import { markMentorAsked } from '../../app/progressStore.ts'
import Mascot from '../../ui/Mascot.tsx'
import ProviderChip from '../../ui/ProviderChip.tsx'
import './assistant.css'

const BUBBLE_SNIPPET = `#include <vector>
#include <utility>

void bubbleSort(std::vector<int>& values) {
    const int n = static_cast<int>(values.size());
    for (int end = n - 1; end > 0; --end) {
        bool swapped = false;
        for (int j = 0; j < end; ++j) {
            if (values[j] > values[j + 1]) {
                std::swap(values[j], values[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`

const OFF_BY_ONE = `#include <iostream>
#include <vector>

int main() {
    std::vector<int> values = {2, 4, 6, 8};
    int sum = 0;
    for (int i = 0; i <= static_cast<int>(values.size()); ++i) {
        sum += values[i];
    }
    std::cout << sum << '\\n';
    return 0;
}`

const POINTER_SNIPPET = `#include <iostream>

void increment(int& value) {
    value += 1;
}

void writePointer(int* value) {
    if (value != nullptr) *value = 42;
}

int main() {
    int number = 7;
    increment(number);
    writePointer(&number);
    std::cout << number << '\\n';
    return 0;
}`

const SNIPPETS: { id: string; label: string; action: AnalysisAction; code: string }[] = [
  { id: 'sum', label: 'Vector sum', action: 'explain', code: STARTER_CODE },
  { id: 'bubble', label: 'Bubble sort', action: 'explain', code: BUBBLE_SNIPPET },
  { id: 'off', label: 'Off-by-one', action: 'debug', code: OFF_BY_ONE },
  { id: 'ptr', label: 'Pointers', action: 'explain', code: POINTER_SNIPPET },
]

export function AssistantView({ state, controller }: { state: AssistantState; controller: AssistantController }) {
  const gutter = useRef<HTMLDivElement>(null)
  const codeCount = characterCount(state.code)
  const questionCount = characterCount(state.question)
  const codeLevel = codeCount > 19000 ? 'is-danger' : codeCount > 16000 ? 'is-warn' : ''
  const questionLevel = questionCount > 1900 ? 'is-danger' : questionCount > 1600 ? 'is-warn' : ''
  const lines = state.code.split('\n')
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void controller.submit() }
  const chipMode = state.result ? state.result.response.mode : 'unknown'
  return <section id="assistant" className="assistant-page" aria-labelledby="assistant-title">
    <a className="assistant-back" href="#workspace">← Back to workspace</a>
    <div className="assistant-heading">
      <div>
        <p className="eyebrow">C++ LEARNING WORKSPACE</p>
        <h1 id="assistant-title" tabIndex={-1}>C++ AI Assistant</h1>
      </div>
      <ProviderChip mode={chipMode} />
    </div>
    <p className="lesson-intro">Explain a C++ example, investigate a bug, or explore improvements. Your code is reviewed as text and is never run.</p>
    <div className="analysis-notice"><strong>Offline demo is the backend default.</strong><p>Each response identifies its mode. Demo responses are canned demonstrations, not real analysis. If the backend is configured for live analysis, submitted code and questions are sent to the AI provider. Keep credentials and private data out of submissions.</p></div>
    <div className="assistant-split">
      <form className="assistant-form" onSubmit={submit} noValidate aria-busy={state.pending}>
        <fieldset disabled={state.pending}>
          <legend>Choose an action</legend>
          <div className="action-options segmented">{ACTIONS.map(action => <label key={action}><input type="radio" name="analysis-action" value={action} checked={state.action === action} onChange={() => controller.edit({ action })} />{action[0].toUpperCase() + action.slice(1)}</label>)}</div>
          {state.errors.action && <p className="assistant-error">{state.errors.action}</p>}
          <div className="snippet-row" role="group" aria-label="Example snippets">
            {SNIPPETS.map(snippet => <button key={snippet.id} type="button" onClick={() => controller.edit({ code: snippet.code, action: snippet.action })}>{snippet.label}</button>)}
          </div>
          <label className="field-label" htmlFor="assistant-code">C++ source code</label>
          <div className="editor-shell">
            <div className="editor-gutter" ref={gutter} aria-hidden="true">{lines.map((_, number) => <span key={number}>{number + 1}</span>)}</div>
            <textarea id="assistant-code" className="code-editor" rows={15} value={state.code} onChange={event => controller.edit({ code: event.target.value })} onScroll={event => { if (gutter.current) gutter.current.scrollTop = event.currentTarget.scrollTop }} aria-invalid={Boolean(state.errors.code)} aria-describedby={`code-help${state.errors.code ? ' code-error' : ''}`} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          </div>
          <p id="code-help" className={`lesson-note counter ${codeLevel}`}>{codeCount.toLocaleString('en-US')} / 20,000 characters. Use Tab to move to the next control.</p>
          {state.errors.code && <p id="code-error" className="assistant-error">{state.errors.code}</p>}
          <label className="field-label" htmlFor="assistant-question">Optional question</label>
          <textarea id="assistant-question" rows={3} value={state.question} onChange={event => controller.edit({ question: event.target.value })} aria-invalid={Boolean(state.errors.question)} aria-describedby={`question-help${state.errors.question ? ' question-error' : ''}`} placeholder="For example: Why does the loop visit every value?" />
          <p id="question-help" className={`lesson-note counter ${questionLevel}`}>{questionCount.toLocaleString('en-US')} / 2,000 characters.</p>
          {state.errors.question && <p id="question-error" className="assistant-error">{state.errors.question}</p>}
          <button className="assistant-submit" type="submit" disabled={state.pending}>{state.pending ? 'Analyzing…' : `Submit for ${state.action}`}</button>
        </fieldset>
      </form>
      <div className="assistant-output">
        {state.pending && <div className="skeleton" aria-hidden="true"><span /><span /><span /></div>}
        {state.pending && <p className="assistant-loading" role="status">Analyzing. Waiting for the backend. Please keep this page open; the request may take up to 70 seconds. Duplicate submissions are disabled.</p>}
        {state.error && <p className="assistant-error assistant-error-panel" role="alert" tabIndex={-1}>{state.error} Your inputs are preserved.</p>}
        {state.result ? <AnalysisResult result={state.result} /> : !state.pending && !state.error && <div className="assistant-empty"><Mascot /><p>Choose an action and submit your example to see a structured response here.</p></div>}
      </div>
    </div>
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
    const handoff = peekHandoff()
    if (!handoff) return
    controller.edit(handoff.question !== undefined ? { code: handoff.code, question: handoff.question } : { code: handoff.code })
    const timer = window.setTimeout(() => clearHandoff(), 0)
    return () => window.clearTimeout(timer)
  }, [controller])
  useEffect(() => {
    if (!state.result) return
    setProviderMode(state.result.response.mode)
    markMentorAsked()
  }, [state.result])
  useEffect(() => {
    if (wasPending.current && !state.pending && (state.result || state.error)) {
      container.current?.querySelector<HTMLElement>(state.error ? '[role="alert"]' : '#analysis-result-title')?.focus()
    }
    wasPending.current = state.pending
  }, [state.pending, state.result, state.error])
  return <div ref={container}><AssistantView state={state} controller={controller} /></div>
}
