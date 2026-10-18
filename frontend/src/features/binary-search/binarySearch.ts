import { validateValues } from '../algorithms/input.ts'
import type { CodeLine, LessonStep } from '../algorithms/types.ts'

export const BINARY_CPP: readonly CodeLine[] = [
  { id: 'include', text: '#include <vector>' },
  { id: 'function', text: 'int binarySearch(const std::vector<int>& a, int target) {' },
  { id: 'bounds', text: '    int low = 0, high = static_cast<int>(a.size()) - 1;' },
  { id: 'loop', text: '    while (low <= high) {' },
  { id: 'mid', text: '        int mid = low + (high - low) / 2;' },
  { id: 'compare', text: '        if (a[mid] == target) {' },
  { id: 'found', text: '            return mid;' },
  { id: 'close-if', text: '        }' },
  { id: 'direction', text: '        if (a[mid] < target) {' },
  { id: 'move-low', text: '            low = mid + 1;' },
  { id: 'else', text: '        } else {' },
  { id: 'move-high', text: '            high = mid - 1;' },
  { id: 'close-else', text: '        }' },
  { id: 'close-loop', text: '    }' },
  { id: 'not-found', text: '    return -1;' },
  { id: 'close-function', text: '}' },
]

export interface BinaryStep extends LessonStep {
  readonly kind: 'start' | 'mid' | 'compare' | 'direction' | 'discard' | 'found' | 'not-found'
  readonly low: number
  readonly mid: number | null
  readonly high: number
  readonly foundIndex: number | null
  readonly discardedIndices: readonly number[]
  readonly target: number
}

export function generateBinarySteps(input: readonly number[], target: number): BinaryStep[] {
  validateValues(input)
  validateValues([target])
  if (input.some((value, i) => i > 0 && value < input[i - 1])) {
    throw new Error('Binary Search requires an array sorted in ascending (nondecreasing) order. Reorder the values before loading; duplicates are allowed.')
  }
  const array = [...input]
  const itemIds = input.map((_, i) => i)
  const steps: BinaryStep[] = []
  let low = 0
  let high = array.length - 1
  let mid: number | null = null
  let comparisons = 0
  const record = (kind: BinaryStep['kind'], codeLineId: string, explanation: string, foundIndex: number | null = null) => {
    steps.push({ array: [...array], itemIds: [...itemIds], kind, codeLineId, explanation, low, mid, high, target, foundIndex, comparisons, swaps: 0, swapped: false,
      comparedIndices: kind === 'compare' || kind === 'direction' ? [mid!] : [],
      discardedIndices: itemIds.filter(i => i < low || i > high) })
  }
  record('start', 'bounds', `Search for ${target}. Set low = 0 and high = ${high}. The array is already sorted.`)
  while (low <= high) {
    mid = low + Math.floor((high - low) / 2)
    record('mid', 'mid', `Choose mid = ${low} + floor((${high} − ${low}) / 2) = ${mid}, with value ${array[mid]}.`)
    comparisons++
    record('compare', 'compare', `Check whether a[${mid}] (${array[mid]}) equals target ${target}. ${array[mid] === target ? 'It matches.' : 'It does not match.'}`)
    if (array[mid] === target) {
      record('found', 'found', `Found ${target} at index ${mid}. With duplicates, this returns one matching index, not necessarily the first.`, mid)
      return steps
    }
    comparisons++
    record('direction', 'direction', `Check whether ${array[mid]} < ${target}. ${array[mid] < target ? 'Search the right half.' : 'Search the left half.'}`)
    if (array[mid] < target) {
      const oldLow = low
      low = mid + 1
      mid = null
      record('discard', 'move-low', `Discard indices ${oldLow} through ${low - 1}: their values are smaller than ${target}. Set low = ${low}.`)
    } else {
      const oldHigh = high
      high = mid - 1
      mid = null
      record('discard', 'move-high', `Discard indices ${high + 1} through ${oldHigh}: their values are larger than ${target}. Set high = ${high}.`)
    }
  }
  mid = null
  record('not-found', 'not-found', `Not found: low (${low}) > high (${high}), so the search range is empty. Return -1.`)
  return steps
}
