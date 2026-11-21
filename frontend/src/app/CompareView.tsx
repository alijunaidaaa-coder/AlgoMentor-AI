import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { generateBubbleSteps, parseArrayInput } from '../features/bubble-sort/bubbleSort'
import { generateSelectionSteps } from '../features/selection-sort/selectionSort'
import { markCompareUsed } from './progressStore'
import { setLessonStatus } from './lessonStatus'
import { useLessonHotkeys } from './useLessonHotkeys'
import PresetBar from '../ui/PresetBar'
import Scrubber from '../ui/Scrubber'
import { presetDuplicates, presetNearlySorted, presetRandom, presetReversed, presetSorted } from '../ui/presets'

const INITIAL = '5, -2, 0, 5, 1'

export default function CompareView({ onShowShortcuts }: { onShowShortcuts: () => void }) {
  const [input, setInput] = useState(INITIAL)
  const [bubble, setBubble] = useState(() => generateBubbleSteps(parseArrayInput(INITIAL)))
  const [selection, setSelection] = useState(() => generateSelectionSteps(parseArrayInput(INITIAL)))
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [delay, setDelay] = useState(800)
  const [error, setError] = useState('')
  const total = Math.max(bubble.length, selection.length)
  const atEnd = index >= total - 1
  const bubbleStep = bubble[Math.min(index, bubble.length - 1)]
  const selectionStep = selection[Math.min(index, selection.length - 1)]

  useEffect(() => { markCompareUsed() }, [])
  useEffect(() => {
    setLessonStatus(`Compare · step ${index + 1} of ${total}`)
    return () => setLessonStatus('')
  }, [index, total])
  useEffect(() => {
    if (!playing || atEnd) return
    const timer = window.setTimeout(() => {
      const next = index + 1
      setIndex(next)
      if (next >= total - 1) setPlaying(false)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [playing, atEnd, index, delay, total])

  function loadFrom(text: string) {
    setPlaying(false)
    setInput(text)
    try {
      const values = parseArrayInput(text)
      setBubble(generateBubbleSteps(values))
      setSelection(generateSelectionSteps(values))
      setIndex(0)
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Please check your array.')
    }
  }

  function move(next: number) {
    setPlaying(false)
    setIndex(Math.max(0, Math.min(total - 1, next)))
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    loadFrom(input)
  }

  useLessonHotkeys(true, {
    onToggle: () => { if (playing) setPlaying(false); else if (!atEnd) setPlaying(true) },
    onPrev: () => move(index - 1),
    onNext: () => move(index + 1),
    onReset: () => move(0),
    onHelp: onShowShortcuts,
  })

  return (
    <section className="compare-view" aria-labelledby="compare-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Lessons / Compare</p>
          <h1 id="compare-title" tabIndex={-1}>Bubble Sort beside Selection Sort</h1>
        </div>
        <span className="meta-pill">Shared input · independent step counts</span>
      </div>
      <p className="lesson-intro">Both algorithms run on the same integers. Playback stays aligned by step index and each visualizer stops at its own last step. Step counts differ, so one side can finish while the other is still scanning.</p>
      <form className="array-form" onSubmit={onSubmit}>
        <label htmlFor="compare-input">Shared array</label>
        <div className="array-input-row">
          <input id="compare-input" value={input} maxLength={160} spellCheck={false} aria-invalid={Boolean(error)} onChange={event => setInput(event.target.value)} />
          <button type="submit">Load array</button>
        </div>
        <PresetBar label="Sorting presets" presets={[
          { id: 'random', label: 'Random', onSelect: () => loadFrom(presetRandom()) },
          { id: 'sorted', label: 'Sorted', onSelect: () => loadFrom(presetSorted()) },
          { id: 'reversed', label: 'Reversed', onSelect: () => loadFrom(presetReversed()) },
          { id: 'duplicates', label: 'Duplicates', onSelect: () => loadFrom(presetDuplicates()) },
          { id: 'nearly', label: 'Nearly sorted', onSelect: () => loadFrom(presetNearlySorted()) },
        ]} />
        {error && <p className="array-error" role="alert">{error} The loaded lesson is unchanged.</p>}
      </form>
      <div className="compare-grid">
        <CompareColumn title="Bubble Sort" stepLabel={index >= bubble.length - 1 ? 'At its last step' : `Step ${index + 1}`} comparisons={bubbleStep.comparisons} swaps={bubbleStep.swaps} array={bubbleStep.array} itemIds={bubbleStep.itemIds} compared={bubbleStep.comparedIndices} swapped={bubbleStep.swapped} settled={position => position >= bubbleStep.sortedFrom} minimum={null} />
        <CompareColumn title="Selection Sort" stepLabel={index >= selection.length - 1 ? 'At its last step' : `Step ${index + 1}`} comparisons={selectionStep.comparisons} swaps={selectionStep.swaps} array={selectionStep.array} itemIds={selectionStep.itemIds} compared={selectionStep.comparedIndices} swapped={selectionStep.swapped} settled={position => position < selectionStep.sortedUntil} minimum={selectionStep.minIndex} />
      </div>
      <div className="playback-card compare-controls">
        <Scrubber index={index} total={total} onScrub={move} />
        <div className="playback-controls" role="group" aria-label="Shared playback controls">
          <button type="button" onClick={() => setPlaying(true)} disabled={playing || atEnd}>Play</button>
          <button type="button" onClick={() => setPlaying(false)} disabled={!playing}>Pause</button>
          <button type="button" onClick={() => move(index - 1)} disabled={index === 0}>Previous</button>
          <button type="button" onClick={() => move(index + 1)} disabled={atEnd}>Next</button>
          <button type="button" onClick={() => move(0)}>Reset</button>
        </div>
        <label className="speed-control" htmlFor="compare-speed">Playback speed
          <select id="compare-speed" value={delay} onChange={event => setDelay(Number(event.target.value))}>
            <option value={1600}>0.5× (slow)</option>
            <option value={800}>1× (normal)</option>
            <option value={400}>2× (fast)</option>
          </select>
        </label>
      </div>
    </section>
  )
}

function CompareColumn({ title, stepLabel, comparisons, swaps, array, itemIds, compared, swapped, settled, minimum }: {
  title: string
  stepLabel: string
  comparisons: number
  swaps: number
  array: readonly number[]
  itemIds: readonly number[]
  compared: readonly number[]
  swapped: boolean
  settled: (position: number) => boolean
  minimum: number | null
}) {
  return (
    <article className="playback-card">
      <div className="playback-heading"><strong>{title}</strong><span>{stepLabel}</span></div>
      <div className="array-scroll" tabIndex={0} role="region" aria-label={`${title} array`}>
        <div className="array-track" style={{ width: `${array.length * 66}px` }}>
          {array.map((value, position) => {
            const isCompared = compared.includes(position)
            return (
              <div key={itemIds[position]} className={`array-item ${settled(position) ? 'settled' : ''} ${isCompared ? 'comparing' : ''} ${swapped && isCompared ? 'swapping' : ''} ${minimum === position ? 'current-minimum' : ''}`} style={{ transform: `translateX(${position * 66}px)` }}>
                <span className="array-value">{value}</span>
                <span className="array-index">[{position}]{minimum === position ? ' min' : ''}</span>
              </div>
            )
          })}
        </div>
      </div>
      <dl className="stat-strip">
        <div><dt>Comparisons</dt><dd>{comparisons}</dd></div>
        <div><dt>Swaps</dt><dd>{swaps}</dd></div>
      </dl>
    </article>
  )
}
