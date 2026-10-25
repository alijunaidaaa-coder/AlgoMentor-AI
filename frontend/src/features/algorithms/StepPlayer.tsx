import { useEffect, useRef, useState } from 'react'
import type { CodeLine, LessonStep } from './types'
import { setActiveLessonHandoff } from '../../app/handoff'
import { lessonQuestion } from '../../app/lessonQuestion'
import { setLessonStatus } from '../../app/lessonStatus'
import { useLessonHotkeys } from '../../app/useLessonHotkeys'
import AskMentorButton from '../../ui/AskMentorButton'
import CodePanel from '../../ui/CodePanel'
import Legend from '../../ui/Legend'
import Mascot from '../../ui/Mascot'
import Scrubber from '../../ui/Scrubber'
import StatsStrip from '../../ui/StatsStrip'
import '../bubble-sort/bubbleSort.css'
import './lessons.css'

/** Shared by the new lessons; loading an input remounts this player to clear timers. */
export default function StepPlayer({ id, title, steps, code, active = false, onComplete, onShowShortcuts }: {
  id: string
  title: string
  steps: readonly LessonStep[]
  code: readonly CodeLine[]
  active?: boolean
  onComplete?: () => void
  onShowShortcuts?: () => void
}) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [delay, setDelay] = useState(800)
  const [celebrate, setCelebrate] = useState(false)
  const finished = useRef(false)
  const step = steps[index]
  const atEnd = index === steps.length - 1
  const isSearch = step.low !== undefined
  const source = code.map(line => line.text).join('\n')
  const question = lessonQuestion(step)

  useEffect(() => {
    if (!playing || atEnd) return
    const timer = window.setTimeout(() => {
      setIndex(index + 1)
      if (index + 1 === steps.length - 1) setPlaying(false)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [playing, atEnd, index, delay, steps.length])

  useEffect(() => {
    if (index === steps.length - 1 && !finished.current) {
      finished.current = true
      setCelebrate(true)
      onComplete?.()
    }
  }, [index, steps.length, onComplete])

  useEffect(() => {
    if (!active) return
    setLessonStatus(`${title} · step ${index + 1} of ${steps.length}`)
    setActiveLessonHandoff(question ? { code: source, question } : { code: source })
  }, [active, title, index, steps.length, source, question])
  useEffect(() => {
    if (!active) return
    return () => { setLessonStatus(''); setActiveLessonHandoff(null) }
  }, [active])

  function move(next: number) {
    setPlaying(false)
    setIndex(Math.max(0, Math.min(steps.length - 1, next)))
  }

  useLessonHotkeys(active, {
    onToggle: () => { if (playing) setPlaying(false); else if (!atEnd) setPlaying(true) },
    onPrev: () => move(index - 1),
    onNext: () => move(index + 1),
    onReset: () => move(0),
    onHelp: () => onShowShortcuts?.(),
  })

  const legend = isSearch
    ? [
        { id: 'low', label: 'Low', swatch: 'low' },
        { id: 'mid', label: 'Mid', swatch: 'mid' },
        { id: 'high', label: 'High', swatch: 'high' },
        { id: 'discard', label: 'Discarded', swatch: 'discard' },
        { id: 'found', label: 'Found', swatch: 'found' },
      ]
    : [
        { id: 'min', label: 'Current minimum', swatch: 'min' },
        { id: 'compare', label: 'Comparison', swatch: 'compare' },
        { id: 'swap', label: 'Swap', swatch: 'swap' },
        { id: 'sorted', label: 'Final position', swatch: 'sorted' },
      ]

  return <div className="lesson-grid">
    <div className="playback-card">
      <div className="playback-heading"><strong>{title} walkthrough</strong><span>Step {index + 1} of {steps.length}</span></div>
      {celebrate && <p className="celebrate" role="status"><Mascot mood="cheer" /> Nice work. You followed this input all the way to the last step.</p>}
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
            return <div key={step.itemIds[position]} className={`array-item ${settled ? 'settled' : ''} ${compared ? 'comparing' : ''} ${step.swapped && compared ? 'swapping' : ''} ${discarded ? 'discarded' : ''} ${step.minIndex === position ? 'current-minimum' : ''} ${step.foundIndex === position ? 'found-cell' : ''} ${step.low === position ? 'is-low' : ''} ${step.mid === position ? 'is-mid' : ''} ${step.high === position ? 'is-high' : ''}`} style={{ transform: `translateX(${position * 66}px)` }}>
              <span className="array-value">{value}</span><span className="array-index">[{position}]{discarded ? ' out' : ''}</span><span className="cell-markers">{markers.join(' / ')}</span>
            </div>
          })}
        </div>
      </div>
      <Legend items={legend} text={isSearch ? 'Labels mark low / mid / high. Gray cells marked “out” are discarded; green marks a match.' : 'Purple: current minimum · Blue: comparison · Amber: swap · Green: final position'} />
      <p className="array-text">Current array: [{step.array.join(', ')}]</p>
      <StatsStrip items={isSearch ? [
        { label: 'Comparisons', value: String(step.comparisons) },
        { label: 'Target', value: String(step.target) },
        { label: 'Low', value: String(step.low) },
        { label: 'Mid', value: step.mid ?? '—' },
        { label: 'High', value: String(step.high) },
        { label: 'Step', value: `${index + 1} / ${steps.length}` },
      ] : [
        { label: 'Comparisons', value: String(step.comparisons) },
        { label: 'Swaps', value: String(step.swaps) },
        { label: 'Swap in this step', value: step.swapped ? 'yes' : 'no' },
        { label: 'Step', value: `${index + 1} / ${steps.length}` },
      ]} />
      {isSearch && <p className="step-metrics">Target: {step.target} · low: {step.low} · mid: {step.mid ?? '—'} · high: {step.high}<br />Bounds outside the array indicate an empty range; they are not array accesses.</p>}
      <Scrubber index={index} total={steps.length} onScrub={move} />
      <div className="playback-controls" role="group" aria-label={`${title} playback controls`}>
        <button type="button" onClick={() => setPlaying(true)} disabled={playing || atEnd}>Play</button>
        <button type="button" onClick={() => setPlaying(false)} disabled={!playing}>Pause</button>
        <button type="button" onClick={() => move(index - 1)} disabled={index === 0}>Previous</button>
        <button type="button" onClick={() => move(index + 1)} disabled={atEnd}>Next</button>
        <button type="button" onClick={() => move(0)}>Reset</button>
      </div>
      <label className="speed-control" htmlFor={`${id}-speed`}>Playback speed <select id={`${id}-speed`} value={delay} onChange={event => setDelay(Number(event.target.value))}><option value={1600}>0.5× (slow)</option><option value={800}>1× (normal)</option><option value={400}>2× (fast)</option></select></label>
      <p className="lesson-note">Next and Previous pause playback. Reset rewinds the loaded input. Play stops at the end.</p>
      <AskMentorButton code={source} question={question} />
    </div>
    <div className="code-stack">
      <CodePanel lines={code} activeId={step.codeLineId} label={`${title} C++ reference`} note="Highlighted line matches this step. Display only; no C++ is executed." />
      <div className="terminal" aria-live="polite" aria-atomic="true">
        <div className="terminal-bar"><span>step explanation</span><strong>{step.kind === 'found' ? 'Found' : step.kind === 'not-found' ? 'Not found' : step.kind === 'done' ? 'Sorted!' : 'Walkthrough'}</strong></div>
        <p>{step.explanation}</p>
      </div>
    </div>
  </div>
}
