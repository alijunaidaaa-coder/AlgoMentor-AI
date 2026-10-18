import { useEffect, useState } from 'react'
import type { CodeLine, LessonStep } from './types'
import '../bubble-sort/bubbleSort.css'
import './lessons.css'

/** Shared by the new lessons; loading an input remounts this player to clear timers. */
export default function StepPlayer({ id, title, steps, code }: {
  id: string; title: string; steps: readonly LessonStep[]; code: readonly CodeLine[]
}) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [delay, setDelay] = useState(800)
  const step = steps[index]
  const atEnd = index === steps.length - 1
  const isSearch = step.low !== undefined

  useEffect(() => {
    if (!playing || atEnd) return
    const timer = window.setTimeout(() => {
      setIndex(index + 1)
      if (index + 1 === steps.length - 1) setPlaying(false)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [playing, atEnd, index, delay, steps.length])

  function move(next: number) {
    setPlaying(false)
    setIndex(Math.max(0, Math.min(steps.length - 1, next)))
  }

  return <div className="lesson-grid">
    <div className="playback-card">
      <div className="playback-heading"><strong>{title} walkthrough</strong><span>Step {index + 1} of {steps.length}</span></div>
      <div className="array-scroll" tabIndex={0} role="region" aria-label={`${title} array; scroll horizontally on small screens`}>
        <div className="array-track extended-track" style={{ width: `${Math.max(1, step.array.length) * 66}px` }}>
          {step.array.length === 0 && <p className="lesson-note">Empty array []</p>}
          {step.array.map((value, position) => {
            const markers = [
              step.minIndex === position ? 'min' : '',
              step.low === position ? 'low' : '',
              step.mid === position ? 'mid' : '',
              step.high === position ? 'high' : '',
              step.foundIndex === position ? 'found' : '',
            ].filter(Boolean)
            const compared = step.comparedIndices.includes(position)
            const discarded = step.discardedIndices?.includes(position)
            const settled = position < (step.sortedUntil ?? 0) || step.foundIndex === position
            return <div key={step.itemIds[position]} className={`array-item ${settled ? 'settled' : ''} ${compared ? 'comparing' : ''} ${step.swapped && compared ? 'swapping' : ''} ${discarded ? 'discarded' : ''} ${step.minIndex === position ? 'current-minimum' : ''} ${step.foundIndex === position ? 'found-cell' : ''}`} style={{ transform: `translateX(${position * 66}px)` }}>
              <span className="array-value">{value}</span><span className="array-index">[{position}]{discarded ? ' out' : ''}</span><span className="cell-markers">{markers.join(' / ')}</span>
            </div>
          })}
        </div>
      </div>
      <p className="array-legend">{isSearch ? 'Labels mark low / mid / high. Gray cells marked “out” are discarded; green marks a match.' : 'Purple: current minimum · Blue: comparison · Amber: swap · Green: final position'}</p>
      <p className="array-text">Current array: [{step.array.join(', ')}]</p>
      {isSearch && <p className="step-metrics">Target: {step.target} · low: {step.low} · mid: {step.mid ?? '—'} · high: {step.high}<br />Bounds outside the array indicate an empty range; they are not array accesses.</p>}
      <div className="step-explanation" aria-live="polite" aria-atomic="true"><strong>{step.kind === 'found' ? 'Found' : step.kind === 'not-found' ? 'Not found' : step.kind === 'done' ? 'Sorted!' : 'Walkthrough'}</strong><p>{step.explanation}</p></div>
      <p className="step-metrics">{isSearch ? 'Value comparisons (== and <)' : 'Comparisons'}: {step.comparisons}{!isSearch && ` · Swaps: ${step.swaps} · Swap in this step: ${step.swapped ? 'yes' : 'no'}`}</p>
      <div className="playback-controls" role="group" aria-label={`${title} playback controls`}>
        <button onClick={() => setPlaying(true)} disabled={playing || atEnd}>Play</button>
        <button onClick={() => setPlaying(false)} disabled={!playing}>Pause</button>
        <button onClick={() => move(index - 1)} disabled={index === 0}>Previous</button>
        <button onClick={() => move(index + 1)} disabled={atEnd}>Next</button>
        <button onClick={() => move(0)}>Reset</button>
      </div>
      <label className="speed-control" htmlFor={`${id}-speed`}>Playback speed <select id={`${id}-speed`} value={delay} onChange={event => setDelay(Number(event.target.value))}><option value={1600}>0.5× (slow)</option><option value={800}>1× (normal)</option><option value={400}>2× (fast)</option></select></label>
      <p className="lesson-note">Next and Previous pause playback. Reset rewinds the loaded input. Play stops at the end.</p>
    </div>
    <div className="cpp-card"><h3>C++ reference</h3><p className="lesson-note">Highlighted line matches this step. Display only; no C++ is executed.</p>
      <pre tabIndex={0} aria-label={`${title} C++ reference`}><code>{code.map((line, number) => <span key={line.id} className={`cpp-line ${line.id === step.codeLineId ? 'active-code-line' : ''}`} aria-current={line.id === step.codeLineId ? 'step' : undefined}><span className="code-number" aria-hidden="true">{number + 1}</span>{line.text}</span>)}</code></pre>
    </div>
  </div>
}
