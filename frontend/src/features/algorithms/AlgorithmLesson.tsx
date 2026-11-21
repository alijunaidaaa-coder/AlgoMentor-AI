import { useState } from 'react'
import type { FormEvent } from 'react'
import { generateSelectionSteps, SELECTION_CPP } from '../selection-sort/selectionSort'
import { generateBinarySteps, BINARY_CPP } from '../binary-search/binarySearch'
import { parseIntegers, parseTarget } from './input'
import StepPlayer from './StepPlayer'
import BigOChart from '../../ui/BigOChart'
import PresetBar from '../../ui/PresetBar'
import { presetBinaryDuplicates, presetDuplicates, presetNearlySorted, presetRandom, presetReversed, presetSorted } from '../../ui/presets'

export default function AlgorithmLesson({ algorithm, active = false, onComplete, onShowShortcuts }: {
  algorithm: 'selection' | 'binary'
  active?: boolean
  onComplete?: () => void
  onShowShortcuts?: () => void
}) {
  const isSearch = algorithm === 'binary'
  const title = isSearch ? 'Binary Search' : 'Selection Sort'
  const [input, setInput] = useState(isSearch ? '-8, -2, 0, 3, 3, 7, 12' : '5, -2, 0, 5, 1')
  const [target, setTarget] = useState('3')
  const [steps, setSteps] = useState(() => isSearch ? generateBinarySteps(parseIntegers(input), 3) : generateSelectionSteps(parseIntegers(input)))
  const [revision, setRevision] = useState(0)
  const [error, setError] = useState('')

  function loadFrom(text: string, nextTarget?: string) {
    const targetText = nextTarget ?? target
    setInput(text)
    if (nextTarget !== undefined) setTarget(nextTarget)
    try {
      const values = parseIntegers(text, isSearch)
      const next = isSearch ? generateBinarySteps(values, parseTarget(targetText)) : generateSelectionSteps(values)
      setSteps(next)
      setRevision(value => value + 1)
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Please check your input.')
    }
  }

  function load(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    loadFrom(input)
  }

  function targetPreset(kind: 'first' | 'middle' | 'last' | 'missing') {
    let values: number[] | null = null
    try { values = parseIntegers(input, true) } catch { values = null }
    if (!values || values.length === 0) {
      loadFrom(input, kind === 'missing' ? '1' : '0')
      return
    }
    if (kind === 'first') { loadFrom(input, String(values[0])); return }
    if (kind === 'last') { loadFrom(input, String(values[values.length - 1])); return }
    if (kind === 'middle') { loadFrom(input, String(values[Math.floor((values.length - 1) / 2)])); return }
    const present = new Set(values)
    let guess = values[values.length - 1] + 1
    if (guess > 99 || present.has(guess)) guess = values[0] - 1
    if (guess < -99 || present.has(guess)) {
      guess = -99
      while (guess <= 99 && present.has(guess)) guess += 1
    }
    loadFrom(input, String(guess))
  }

  return <section id={algorithm === 'selection' ? 'selection-sort' : 'binary-search'} className="bubble-lesson" aria-labelledby={`${algorithm}-title`}>
    <div className="section-heading"><div><p className="eyebrow">ALGORITHMS / LESSON {isSearch ? '03' : '02'}</p><h2 id={`${algorithm}-title`} tabIndex={-1}>{title}</h2></div><span className="meta-pill">{isSearch ? 'Sorted input · Iterative search' : 'Ascending order · Select the minimum'}</span></div>
    <p className="lesson-intro">{isSearch ? 'Start with a sorted array. Compare the middle value with your target, then discard the half that cannot contain it. Continue until a match is found or the range is empty.' : 'Find the minimum value in the unsorted region, then swap it into the next position. The sorted prefix grows by one position after each pass.'}</p>
    <form className="array-form" onSubmit={load}>
      <label htmlFor={`${algorithm}-input`}>{isSearch ? 'Sorted ascending array' : 'Your array'}</label>
      <div className="array-input-row"><input id={`${algorithm}-input`} value={input} maxLength={160} onChange={event => setInput(event.target.value)} aria-describedby={`${algorithm}-hint${error ? ` ${algorithm}-error` : ''}`} aria-invalid={Boolean(error)} spellCheck={false} /><button type="submit">{isSearch ? 'Load search' : 'Load array'}</button></div>
      {isSearch ? (
        <PresetBar label="Sorted array presets" presets={[
          { id: 'random-sorted', label: 'Random sorted', onSelect: () => loadFrom(presetSorted()) },
          { id: 'duplicates', label: 'Duplicates', onSelect: () => loadFrom(presetBinaryDuplicates()) },
          { id: 'empty', label: 'Empty array', onSelect: () => loadFrom('') },
        ]} />
      ) : (
        <PresetBar label="Array presets" presets={[
          { id: 'random', label: 'Random', onSelect: () => loadFrom(presetRandom()) },
          { id: 'sorted', label: 'Sorted', onSelect: () => loadFrom(presetSorted()) },
          { id: 'reversed', label: 'Reversed', onSelect: () => loadFrom(presetReversed()) },
          { id: 'duplicates', label: 'Duplicates', onSelect: () => loadFrom(presetDuplicates()) },
          { id: 'nearly', label: 'Nearly sorted', onSelect: () => loadFrom(presetNearlySorted()) },
        ]} />
      )}
      {isSearch && <div className="target-field"><label htmlFor="binary-target">Target integer</label><input id="binary-target" type="text" inputMode="text" maxLength={12} value={target} onChange={event => setTarget(event.target.value)} aria-describedby={`binary-hint${error ? ' binary-error' : ''}`} aria-invalid={Boolean(error)} /></div>}
      {isSearch && <PresetBar label="Target presets" presets={[
        { id: 'first', label: 'First', onSelect: () => targetPreset('first') },
        { id: 'middle', label: 'Middle', onSelect: () => targetPreset('middle') },
        { id: 'last', label: 'Last', onSelect: () => targetPreset('last') },
        { id: 'missing', label: 'Missing', onSelect: () => targetPreset('missing') },
      ]} />}
      <p id={`${algorithm}-hint`}>{isSearch ? 'Enter 0–12 sorted integers separated by commas; leave the array blank to search an empty array. Duplicates are allowed. Target and array values must be between -99 and 99. Unsorted input is rejected; nothing is silently sorted.' : 'Enter 1–12 integers between -99 and 99, separated by commas. Negative values, zero, and duplicates are allowed.'} Load applies edits; Reset rewinds the loaded input.</p>
      {error && <p id={`${algorithm}-error`} className="array-error" role="alert">{error} The loaded walkthrough is unchanged.</p>}
    </form>
    <StepPlayer key={revision} id={algorithm} title={title} steps={steps} code={isSearch ? BINARY_CPP : SELECTION_CPP} active={active} onComplete={onComplete} onShowShortcuts={onShowShortcuts} />
    <div className="lesson-notes">
      <article><h3>What to notice</h3>{isSearch ? <><p>The inclusive range [low, high] contains every remaining candidate. A smaller middle value rules out everything through mid; a larger middle value rules out everything from mid onward. The next range excludes mid, so the search always progresses.</p><p>With duplicates, the first match encountered is returned; it is not guaranteed to be the first occurrence. A missing target returns -1. Try target 4 with the default input, or an empty array. All indices refer to your supplied sorted array.</p></> : <><p>The current minimum is the smallest value examined in this pass. After scanning the whole unsorted region, put that minimum at the front of it. Equal values do not replace the current minimum.</p><p>This version is not stable: a nonadjacent swap can change the relative order of equal values. It performs n(n − 1) / 2 comparisons even for sorted input, and at most n − 1 swaps. Try 2, 2, 1 to see duplicate identities change order.</p></>}</article>
      <article><h3>Time and space</h3><dl className="complexity"><div><dt>Time</dt><dd>{isSearch ? 'Best O(1); typical/worst O(log n) for the iterative search on an already-sorted array. Empty input takes O(1).' : 'Best, average, and worst O(n²); empty/single-element input takes O(1).'}</dd></div><div><dt>Algorithm auxiliary space</dt><dd>O(1): {isSearch ? 'only bounds and a middle index; no recursion.' : 'the C++ algorithm sorts in place.'}</dd></div><div><dt>Visualization snapshot storage</dt><dd>{isSearch ? 'O(n log n) worst case: O(log n) steps, each copying O(n) values, identities, and discarded indices.' : 'O(n³) worst case: O(n²) steps, each storing O(n) values and identities.'}</dd></div></dl><p className="lesson-note">{isSearch ? 'Input parsing and sortedness validation take O(n) before the search; copying snapshots adds visualization overhead. These are separate from the C++ search complexity.' : 'This teaching tool copies the input and stores every animation snapshot; that memory is separate from algorithm auxiliary space.'}</p></article>
      <BigOChart highlight={isSearch ? 'logn' : 'n2'} />
    </div>
  </section>
}

