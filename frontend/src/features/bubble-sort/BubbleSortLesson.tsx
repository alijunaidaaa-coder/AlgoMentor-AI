import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { CPP_LINES, DEFAULT_INPUT, generateBubbleSteps, parseArrayInput } from './bubbleSort'
import './bubbleSort.css'

export default function BubbleSortLesson() {
  const [input, setInput] = useState(DEFAULT_INPUT)
  const [steps, setSteps] = useState(() => generateBubbleSteps(parseArrayInput(DEFAULT_INPUT)))
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [delay, setDelay] = useState(800)
  const [error, setError] = useState('')
  const step = steps[index]
  const atEnd = index === steps.length - 1

  useEffect(() => {
    if (!playing || atEnd) return
    const timer = window.setTimeout(() => {
      const next = index + 1
      setIndex(next)
      if (next === steps.length - 1) setPlaying(false)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [playing, atEnd, index, delay, steps.length])

  function loadArray(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPlaying(false)
    try {
      const next = generateBubbleSteps(parseArrayInput(input))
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

  return (
    <section id="algorithms" className="bubble-lesson" aria-labelledby="bubble-title">
      <div className="section-heading">
        <div><p className="eyebrow">ALGORITHMS / LESSON 01</p><h2 id="bubble-title">Bubble Sort</h2></div>
        <span className="badge">Ascending order · Early exit</span>
      </div>
      <p className="lesson-intro">Compare neighbors. Swap them when the left value is larger. Each pass moves the largest remaining value to the right, so the unsorted region gets smaller. A pass with no swaps ends the algorithm early.</p>
      <form className="array-form" onSubmit={loadArray}>
        <label htmlFor="bubble-input">Your array</label>
        <div className="array-input-row"><input id="bubble-input" value={input} maxLength={160} onChange={event => setInput(event.target.value)} aria-describedby={`array-hint${error ? ' array-error' : ''}`} aria-invalid={Boolean(error)} spellCheck={false} /><button type="submit">Load array</button></div>
        <p id="array-hint">Enter 1–12 integers from -99 to 99, separated by commas. Negative values, zero, and duplicates are welcome. Load applies your edits; Reset rewinds the loaded array.</p>
        {error && <p id="array-error" className="array-error" role="alert">{error} The loaded lesson is unchanged.</p>}
      </form>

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
          <p className="array-legend">Blue: comparing · Amber: swapped · Green: final position</p>
          <p className="array-text">Current array: [{step.array.join(', ')}]</p>
          <div className="step-explanation" aria-live="polite" aria-atomic="true"><strong>{step.kind === 'done' ? 'Sorted!' : step.swapped ? 'Swap' : step.kind === 'compare' ? 'Compare' : 'Walkthrough'}</strong><p>{step.explanation}</p></div>
          <p className="step-metrics">Comparisons: {step.comparisons} · Swaps: {step.swaps} · Swap in this step: {step.swapped ? 'yes' : 'no'}</p>
          <div className="playback-controls" role="group" aria-label="Playback controls">
            <button onClick={() => setPlaying(true)} disabled={playing || atEnd}>Play</button>
            <button onClick={() => setPlaying(false)} disabled={!playing}>Pause</button>
            <button onClick={() => move(index - 1)} disabled={index === 0}>Previous</button>
            <button onClick={() => move(index + 1)} disabled={atEnd}>Next</button>
            <button onClick={() => move(0)}>Reset</button>
          </div>
          <label className="speed-control" htmlFor="bubble-speed">Playback speed <select id="bubble-speed" value={delay} onChange={event => setDelay(Number(event.target.value))}><option value={1600}>0.5× (slow)</option><option value={800}>1× (normal)</option><option value={400}>2× (fast)</option></select></label>
          <p className="lesson-note">Play stops at the end. Use Reset to replay, or Previous to revisit a step.</p>
        </div>

        <div className="cpp-card">
          <h3>C++ reference</h3><p className="lesson-note">The highlighted line matches the current step. This example is display only.</p>
          <pre tabIndex={0} aria-label="C++ Bubble Sort reference"><code>{CPP_LINES.map((line, lineIndex) => <span key={line.id} className={`cpp-line ${line.id === step.codeLineId ? 'active-code-line' : ''}`} aria-current={line.id === step.codeLineId ? 'step' : undefined}><span className="code-number" aria-hidden="true">{lineIndex + 1}</span>{line.text}{'\n'}</span>)}</code></pre>
        </div>
      </div>

      <div className="lesson-notes">
        <article><h3>What to notice</h3><p>After each complete pass, the largest value in the unsorted region is in its final position. The next pass skips that sorted suffix. We only swap when the left value is strictly greater, so equal values keep their original relative order: Bubble Sort is stable.</p><p>Watch the default example to see negative numbers and duplicates. Try <code>1, 2, 3, 4</code> to see early exit, or <code>4, 3, 2, 1</code> to see the worst case.</p></article>
        <article><h3>Time and space</h3><dl className="complexity"><div><dt>Best time</dt><dd>O(n): a sorted array needs one pass.</dd></div><div><dt>Average / worst time</dt><dd>O(n²): repeated adjacent comparisons.</dd></div><div><dt>Algorithm auxiliary space</dt><dd>O(1): the C++ algorithm sorts in place.</dd></div><div><dt>Animation snapshot memory</dt><dd>O(n³) worst case: O(n²) steps, each storing O(n) values and identities. This teaching tool also copies the input.</dd></div></dl><p className="lesson-note">An empty or single-element array takes O(1) time. For a reverse-sorted array of distinct values, comparisons and swaps both total n(n − 1) / 2.</p></article>
      </div>
    </section>
  )
}
