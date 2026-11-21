import { useState } from 'react'
import type { ReactNode } from 'react'
import type { AssistantState } from './controller.ts'

export default function AnalysisResult({ result }: { result: NonNullable<AssistantState['result']> }) {
  const { response, submitted } = result
  const [copied, setCopied] = useState<string | null>(null)
  const issues = response.suspected_issues.length ? response.suspected_issues.join('\n') : 'No suspected issues were reported. This does not establish that the code is correct.'
  const improvements = response.suggested_improvements.length ? response.suggested_improvements.join('\n') : 'No improvements were reported.'
  const complexity = response.complexity_notes ?? 'No complexity assessment was provided.'
  const everything = [`Explanation\n${response.explanation}`, `Suspected issues\n${issues}`, `Suggested improvements\n${improvements}`, `Complexity notes\n${complexity}`].join('\n\n')

  function copyText(id: string, text: string) {
    const done = () => {
      setCopied(id)
      window.setTimeout(() => setCopied(current => current === id ? null : current), 1600)
    }
    const fallback = () => {
      try {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        document.body.appendChild(area)
        area.select()
        document.execCommand('copy')
        document.body.removeChild(area)
        done()
      } catch { /* clipboard unavailable */ }
    }
    const clipboard = navigator.clipboard
    if (clipboard?.writeText) clipboard.writeText(text).then(done, fallback)
    else fallback()
  }

  return <section className="analysis-result" aria-labelledby="analysis-result-title">
    <div className="result-head">
      <h2 id="analysis-result-title" tabIndex={-1}>{response.action[0].toUpperCase() + response.action.slice(1)} response</h2>
      <button type="button" onClick={() => copyText('all', everything)}>{copied === 'all' ? 'Copied' : 'Copy'}</button>
    </div>
    <div className={response.is_demo ? 'demo-banner' : 'analysis-notice'}>
      <strong>{response.is_demo ? 'DEMO / MOCK — demonstration only' : 'AI-generated static review'}</strong>
      {response.is_demo && <p>No real AI analysis was performed. These are canned examples, not findings about your code.</p>}
      <p>{response.notice}</p>
    </div>
    <ResultBlock title="Explanation" variant="is-neutral" copyLabel={copied === 'explanation' ? 'Copied' : 'Copy'} onCopy={() => copyText('explanation', response.explanation)}>
      <p className="response-text">{response.explanation}</p>
    </ResultBlock>
    <ResultBlock title="Suspected issues" variant="is-warn" copyLabel={copied === 'issues' ? 'Copied' : 'Copy'} onCopy={() => copyText('issues', issues)}>
      {response.suspected_issues.length ? <ul>{response.suspected_issues.map((item, index) => <li className="response-text" key={index}>{item}</li>)}</ul> : <p>No suspected issues were reported. This does not establish that the code is correct.</p>}
    </ResultBlock>
    <ResultBlock title="Suggested improvements" variant="is-ok" copyLabel={copied === 'improvements' ? 'Copied' : 'Copy'} onCopy={() => copyText('improvements', improvements)}>
      {response.suggested_improvements.length ? <ul>{response.suggested_improvements.map((item, index) => <li className="response-text" key={index}>{item}</li>)}</ul> : <p>No improvements were reported.</p>}
    </ResultBlock>
    <ResultBlock title="Complexity notes" variant="is-neutral" copyLabel={copied === 'complexity' ? 'Copied' : 'Copy'} onCopy={() => copyText('complexity', complexity)}>
      <p className="response-text">{complexity}</p>
    </ResultBlock>
    <details className="result-block">
      <summary>Submitted code and question for this response</summary>
      <pre><code>{submitted.code}</code></pre>
      <p className="response-text">{submitted.question || 'No optional question submitted.'}</p>
    </details>
    <p className="lesson-note">Results refer to this submission. Editor changes apply to the next request. Code is never compiled or executed.</p>
  </section>
}

function ResultBlock({ title, variant, children, copyLabel, onCopy }: {
  title: string
  variant: string
  children: ReactNode
  copyLabel: string
  onCopy: () => void
}) {
  return (
    <details className={`result-block ${variant}`} open>
      <summary>
        <Mark variant={variant} />
        <span>{title}</span>
      </summary>
      <div className="result-body">
        {children}
        <button type="button" onClick={onCopy}>{copyLabel}</button>
      </div>
    </details>
  )
}

function Mark({ variant }: { variant: string }) {
  const color = variant === 'is-warn' ? 'var(--warn)' : variant === 'is-ok' ? 'var(--success)' : 'var(--accent)'
  return <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke={color} strokeWidth="1.6" />{variant === 'is-warn' ? <path d="M8 4.5v4M8 11h.01" stroke={color} strokeWidth="1.6" /> : <path d="m5 8 2 2 4-4" fill="none" stroke={color} strokeWidth="1.6" />}</svg>
}
