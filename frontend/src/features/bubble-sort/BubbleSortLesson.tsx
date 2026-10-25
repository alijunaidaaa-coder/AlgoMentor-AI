import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { CPP_LINES, DEFAULT_INPUT, generateBubbleSteps, parseArrayInput } from './bubbleSort'
import { setActiveLessonHandoff } from '../../app/handoff'
import { lessonQuestion } from '../../app/lessonQuestion'
import { setLessonStatus } from '../../app/lessonStatus'
import { useLessonHotkeys } from '../../app/useLessonHotkeys'
import AskMentorButton from '../../ui/AskMentorButton'
import BigOChart from '../../ui/BigOChart'
import CodePanel from '../../ui/CodePanel'
import Legend from '../../ui/Legend'
import Mascot from '../../ui/Mascot'
import PresetBar from '../../ui/PresetBar'
import Scrubber from '../../ui/Scrubber'
import StatsStrip from '../../ui/StatsStrip'
import { presetDuplicates, presetNearlySorted, presetRandom, presetReversed, presetSorted } from '../../ui/presets'
import './bubbleSort.css'

export default function BubbleSortLesson({ active = false, onComplete, onShowShortcuts }: {
  active?: boolean
  onComplete?: () => void
  onShowShortcuts?: () => void
}) {
  const [input, setInput] = useState(DEFAULT_INPUT)
  const [steps, setSteps] = useState(() => generateBubbleSteps(parseArrayInput(DEFAULT_INPUT)))
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [delay, setDelay] = useState(800)
  const [error, setError] = useState('')
  const [celebrate, setCelebrate] = useState(false)
  const finished = useRef(false)
  const step = steps[index]
  const atEnd = index === steps.length - 1
  const code = CPP_LINES.map(line => line.text).join('\n')
  const question = lessonQuestion(step)

  useEffect(() => {
    if (!playing || atEnd) return
    const timer = window.setTimeout(() => {
      const next = index + 1
      setIndex(next)
      if (next === steps.length - 1) setPlaying(false)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [playing, atEnd, index, delay, steps.length])

  useEffect(() => { finished.current = false; setCelebrate(false) }, [steps])
  useEffect(() => {
    if (index === steps.length - 1 && !finished.current) {
      finished.current = true
      setCelebrate(true)
      onComplete?.()
    }
  }, [index, steps.length, onComplete])

  useEffect(() => {
    if (!active) return
    setLessonStatus(`Bubble Sort · step ${index + 1} of ${steps.length}`)
    setActiveLessonHandoff(question ? { code, question } : { code })
  }, [active, index, steps.length, code, question])
  useEffect(() => {
    if (!active) return
    return () => { setLessonStatus(''); setActiveLessonHandoff(null) }
  }, [active])

  function loadFrom(text: string) {
    setPlaying(false)
    setInput(text)
    try {
      const next = generateBubbleSteps(parseArrayInput(text))
      setSteps(next)
      setIndex(0)
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Please check your array.')
    }
  }

  function move(next: number) {
    setPlaying(false)
    setIndex(Math.max(0, Math.min(steps.length - 1, next)))
  }

  function loadArray(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    loadFrom(input)
  }

  useLessonHotkeys(active, {
    onToggle: () => { if (playing) setPlaying(false); else if (!atEnd) setPlaying(true) },
    onPrev: () => move(index - 1),
    onNext: () => move(index + 1),
    onReset: () => move(0),
    onHelp: () => onShowShortcuts?.(),
  })

  return (
    <section id="algorithms" className="bubble-lesson" aria-labelledby="bubble-title">
      <div className="section-heading">
        <div><p className="eyebrow">ALGORITHMS / LESSON 01</p><h2 id="bubble-title" tabIndex={-1}>Bubble Sort</h2></div>
        <span className="meta-pill">Ascending order · Early exit</span>
      </div>
      <p className="lesson-intro">Compare neighbors. Swap them when the left value is larger. Each pass moves the largest remaining value to the right, so the unsorted region gets smaller. A pass with no swaps ends the algorithm early.</p>
      <form className="array-form" onSubmit={loadArray}>
        <label htmlFor="bubble-input">Your array</label>
        <div className="array-input-row">
          <input id="bubble-input" value={input} maxLength={160} onChange={event => setInput(event.target.value)} aria-describedby={`array-hint${error ? ' array-error' : ''}`} aria-invalid={Boolean(error)} spellCheck={false} />
          <button type="submit">Load array</button>
        </div>
        <PresetBar label="Array presets" presets={[
          { id: 'random', label: 'Random', onSelect: () => loadFrom(presetRandom()) },
          { id: 'sorted', label: 'Sorted', onSelect: () => loadFrom(presetSorted()) },
          { id: 'reversed', label: 'Reversed', onSelect: () => loadFrom(presetReversed()) },
          { id: 'duplicates', label: 'Duplicates', onSelect: () => loadFrom(presetDuplicates()) },
          { id: 'nearly', label: 'Nearly sorted', onSelect: () => loadFrom(presetNearlySorted()) },
        ]} />
        <p id="array-hint">Enter 1–12 integers from -99 to 99, separated by commas. Negative values, zero, and duplicates are welcome. Load applies your edits; Reset rewinds the loaded array.</p>
        {error && <p id="array-error" className="array-error" role="alert">{error} The loaded lesson is unchanged.</p>}
      </form>
      {celebrate && <p className="celebrate" role="status"><Mascot mood="cheer" /> Nice work. You followed this input all the way to the last step.</p>}
      <div className="lesson-grid">
        <div className="playback-card">
          <div className="playback-heading"><strong>Array walkthrough</strong><span>Step {index + 1} of {steps.length}</span></div>
          <div className="array-scroll" tabIndex={0} role="region" aria-label="Array visualization; scroll horizontally on small screens">
            <div className="array-track" style={{ width: `${step.array.length * 66}px` }}>
              {step.array.map((value, position) => {
                const compared = step.comparedIndices.includes(position)
                return <div key={step.itemIds[position]} className={`array-item ${compared ? (step.swapped ? 'swapping' : 'comparing') : ''} ${position >= step.sortedFrom ? 'settled' : ''}`} style={{ transform: `translateX(${position * 66}px)` }}>
                  <span className="array-value">{value}</span><span className="array-index">[{position}]</span>
                </div>
              })}
            </div>
          </div>
          <Legend items={[
            { id: 'compare', label: 'Comparing', swatch: 'compare' },
            { id: 'swap', label: 'Swap', swatch: 'swap' },
            { id: 'sorted', label: 'Final position', swatch: 'sorted' },
          ]} text="Blue: comparing · Amber: swapped · Green: final position" />
          <p className="array-text">Current array: [{step.array.join(', ')}]</p>
          <StatsStrip items={[
            { label: 'Comparisons', value: String(step.comparisons) },
            { label: 'Swaps', value: String(step.swaps) },
            { label: 'Swap in this step', value: step.swapped ? 'yes' : 'no' },
            { label: 'Step', value: `${index + 1} / ${steps.length}` },
          ]} />
          <Scrubber index={index} total={steps.length} onScrub={move} />
          <div className="playback-controls" role="group" aria-label="Playback controls">
            <button type="button" onClick={() => setPlaying(true)} disabled={playing || atEnd}>Play</button>
            <button type="button" onClick={() => setPlaying(false)} disabled={!playing}>Pause</button>
            <button type="button" onClick={() => move(index - 1)} disabled={index === 0}>Previous</button>
            <button type="button" onClick={() => move(index + 1)} disabled={atEnd}>Next</button>
            <button type="button" onClick={() => move(0)}>Reset</button>
          </div>
          <label className="speed-control" htmlFor="bubble-speed">Playback speed <select id="bubble-speed" value={delay} onChange={event => setDelay(Number(event.target.value))}><option value={1600}>0.5× (slow)</option><option value={800}>1× (normal)</option><option value={400}>2× (fast)</option></select></label>
          <p className="lesson-note">Play stops at the end. Use Reset to replay, or Previous to revisit a step.</p>
          <AskMentorButton code={code} question={question} />
        </div>
        <div className="code-stack">
          <CodePanel lines={CPP_LINES} activeId={step.codeLineId} label="C++ Bubble Sort reference" note="The highlighted line matches the current step. This example is display only." />
          <div className="terminal" aria-live="polite" aria-atomic="true">
            <div className="terminal-bar"><span>step explanation</span><strong>{step.kind === 'done' ? 'Sorted!' : step.swapped ? 'Swap' : step.kind === 'compare' ? 'Compare' : 'Walkthrough'}</strong></div>
            <p>{step.explanation}</p>
          </div>
        </div>
      </div>
      <div className="lesson-notes">
        <article><h3>What to notice</h3><p>After each complete pass, the largest value in the unsorted region is in its final position. The next pass skips that sorted suffix. We only swap when the left value is strictly greater, so equal values keep their original relative order: Bubble Sort is stable.</p><p>Watch the default example to see negative numbers and duplicates. Try <code>1, 2, 3, 4</code> to see early exit, or <code>4, 3, 2, 1</code> to see the worst case.</p></article>
        <article><h3>Time and space</h3><dl className="complexity"><div><dt>Best time</dt><dd>O(n): a sorted array needs one pass.</dd></div><div><dt>Average / worst time</dt><dd>O(n²): repeated adjacent comparisons.</dd></div><div><dt>Algorithm auxiliary space</dt><dd>O(1): the C++ algorithm sorts in place.</dd></div><div><dt>Animation snapshot memory</dt><dd>O(n³) worst case: O(n²) steps, each storing O(n) values and identities. This teaching tool also copies the input.</dd></div></dl><p className="lesson-note">An empty or single-element array takes O(1) time. For a reverse-sorted array of distinct values, comparisons and swaps both total n(n − 1) / 2.</p></article>
        <BigOChart highlight="n2" />
      </div>
    </section>
  )
}
