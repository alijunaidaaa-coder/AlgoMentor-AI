import { validateValues } from '../algorithms/input.ts'
import type { CodeLine, LessonStep } from '../algorithms/types.ts'

export const SELECTION_CPP: readonly CodeLine[] = [
  { id: 'include-vector', text: '#include <vector>' },
  { id: 'include-utility', text: '#include <utility>' },
  { id: 'function', text: 'void selectionSort(std::vector<int>& a) {' },
  { id: 'size', text: '    const int n = static_cast<int>(a.size());' },
  { id: 'pass', text: '    for (int i = 0; i < n - 1; ++i) {' },
  { id: 'minimum', text: '        int minIndex = i;' },
  { id: 'scan', text: '        for (int j = i + 1; j < n; ++j) {' },
  { id: 'compare', text: '            if (a[j] < a[minIndex]) {' },
  { id: 'new-minimum', text: '                minIndex = j;' },
  { id: 'close-if', text: '            }' },
  { id: 'close-scan', text: '        }' },
  { id: 'check-swap', text: '        if (minIndex != i) {' },
  { id: 'swap', text: '            std::swap(a[i], a[minIndex]);' },
  { id: 'close-swap', text: '        }' },
  { id: 'close-pass', text: '    }' },
  { id: 'done', text: '}' },
]

export interface SelectionStep extends LessonStep {
  readonly kind: 'start' | 'minimum' | 'compare' | 'new-minimum' | 'check-swap' | 'swap' | 'pass-end' | 'done'
  readonly sortedUntil: number
  readonly minIndex: number | null
}

export function generateSelectionSteps(input: readonly number[]): SelectionStep[] {
  validateValues(input)
  const array = [...input]
  const itemIds = input.map((_, i) => i)
  const steps: SelectionStep[] = []
  let comparisons = 0
  let swaps = 0
  let sortedUntil = 0
  let minIndex: number | null = null
  const record = (kind: SelectionStep['kind'], codeLineId: string, explanation: string, comparedIndices: number[] = [], swapped = false) => {
    steps.push({ array: [...array], itemIds: [...itemIds], kind, codeLineId, explanation, comparedIndices: [...comparedIndices], swapped, comparisons, swaps, sortedUntil, minIndex })
  }
  record('start', 'size', `Start with ${array.length} elements. Select the smallest remaining value for each position.`)
  for (let i = 0; i < array.length - 1; i++) {
    minIndex = i
    record('minimum', 'minimum', `Start position ${i}. The current minimum is ${array[i]} at index ${i}.`)
    for (let j = i + 1; j < array.length; j++) {
      comparisons++
      const smaller = array[j] < array[minIndex]
      record('compare', 'compare', `Compare index ${j} (${array[j]}) with minimum index ${minIndex} (${array[minIndex]}). ${smaller ? 'A smaller value was found.' : 'Keep the current minimum.'}`, [minIndex, j])
      if (smaller) {
        minIndex = j
        record('new-minimum', 'new-minimum', `Update the current minimum to ${array[j]} at index ${j}.`)
      }
    }
    record('check-swap', 'check-swap', minIndex === i ? `The minimum is already at index ${i}; no swap is needed.` : `The minimum is at index ${minIndex}; swap it into index ${i} next.`)
    if (minIndex !== i) {
      const source = minIndex
      ;[array[i], array[source]] = [array[source], array[i]]
      ;[itemIds[i], itemIds[source]] = [itemIds[source], itemIds[i]]
      swaps++
      minIndex = i
      record('swap', 'swap', `Swap indices ${i} and ${source}. The selected minimum moves to index ${i}.`, [i, source], true)
    }
    sortedUntil = i + 1
    minIndex = null
    record('pass-end', 'close-pass', `Indices 0 through ${i} are now in their final positions.`)
  }
  sortedUntil = array.length
  minIndex = null
  record('done', 'done', array.length < 2 ? 'Fewer than two values: already sorted without comparisons.' : 'Finished. The array is sorted in ascending order.')
  return steps
}
