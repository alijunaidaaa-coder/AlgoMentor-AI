import type { AssistantState } from './controller.ts'

export default function AnalysisResult({ result }: { result: NonNullable<AssistantState['result']> }) {
  const { response, submitted } = result
  return <section className="analysis-result" aria-labelledby="analysis-result-title">
    <h2 id="analysis-result-title" tabIndex={-1}>{response.action[0].toUpperCase() + response.action.slice(1)} response</h2>
    <div className={response.is_demo ? 'demo-banner' : 'analysis-notice'}>
      <strong>{response.is_demo ? 'DEMO / MOCK — demonstration only' : 'AI-generated static review'}</strong>
      {response.is_demo && <p>No real AI analysis was performed. These are canned examples, not findings about your code.</p>}
      <p>{response.notice}</p>
    </div>
    <article><h3>Explanation</h3><p className="response-text">{response.explanation}</p></article>
    <article><h3>Suspected issues</h3>{response.suspected_issues.length ? <ul>{response.suspected_issues.map((item, index) => <li className="response-text" key={index}>{item}</li>)}</ul> : <p>No suspected issues were reported. This does not establish that the code is correct.</p>}</article>
    <article><h3>Suggested improvements</h3>{response.suggested_improvements.length ? <ul>{response.suggested_improvements.map((item, index) => <li className="response-text" key={index}>{item}</li>)}</ul> : <p>No improvements were reported.</p>}</article>
    <article><h3>Complexity notes</h3><p className="response-text">{response.complexity_notes ?? 'No complexity assessment was provided.'}</p></article>
    <details><summary>Submitted code and question for this response</summary><pre><code>{submitted.code}</code></pre><p className="response-text">{submitted.question || 'No optional question submitted.'}</p></details>
    <p className="lesson-note">Results refer to this submission. Editor changes apply to the next request. Code is never compiled or executed.</p>
  </section>
}
