/** Reviewed C++ example: display only; never compiled or executed. */
export const CPP_LINES = [
  { id: 'include-vector', text: '#include <vector>' },
  { id: 'include-utility', text: '#include <utility>' },
  { id: 'function', text: 'void bubbleSort(std::vector<int>& a) {' },
  { id: 'size', text: '    const int n = static_cast<int>(a.size());' },
  { id: 'pass', text: '    for (int end = n - 1; end > 0; --end) {' },
  { id: 'flag', text: '        bool swapped = false;' },
  { id: 'loop', text: '        for (int j = 0; j < end; ++j) {' },
  { id: 'compare', text: '            if (a[j] > a[j + 1]) {' },
  { id: 'swap', text: '                std::swap(a[j], a[j + 1]); swapped = true;' },
  { id: 'close-if', text: '            }' },
  { id: 'close-loop', text: '        }' },
  { id: 'early-exit', text: '        if (!swapped) break;' },
  { id: 'close-pass', text: '    }' },
  { id: 'done', text: '}' },
] as const

export type CodeLineId = typeof CPP_LINES[number]['id']
export type StepKind = 'start' | 'pass' | 'compare' | 'swap' | 'pass-end' | 'done'

export interface BubbleStep {
  readonly array: readonly number[]
  /** Stable identities let equal values animate independently. */
  readonly itemIds: readonly number[]
  readonly comparedIndices: readonly number[]
  readonly swapped: boolean
  readonly explanation: string
  readonly codeLineId: CodeLineId
  readonly kind: StepKind
  readonly sortedFrom: number
  readonly comparisons: number
  readonly swaps: number
}

export const DEFAULT_INPUT = '5, -2, 0, 5, 1'
export const MAX_ITEMS = 12

export function parseArrayInput(text: string): number[] {
  const tokens = text.trim().split(',')
  if (!text.trim() || tokens.length > MAX_ITEMS) {
    throw new Error(`Enter 1–${MAX_ITEMS} integers separated by commas.`)
  }
  if (tokens.some(token => !/^[+-]?\d+$/.test(token.trim()))) {
    throw new Error('Use comma-separated integers, for example: 5, -2, 0, 5, 1. No empty entries or decimals.')
  }
  const values = tokens.map(token => Number(token.trim()))
  if (values.some(value => !Number.isSafeInteger(value) || value < -99 || value > 99)) {
    throw new Error('Each integer must be between -99 and 99.')
  }
  return values
}

/** Pure, deterministic snapshots; the caller's input is never changed. */
export function generateBubbleSteps(input: readonly number[]): BubbleStep[] {
  if (input.length > MAX_ITEMS || input.some(value => !Number.isSafeInteger(value) || value < -99 || value > 99)) {
    throw new Error(`Expected at most ${MAX_ITEMS} integers between -99 and 99.`)
  }
  const array = [...input]
  const itemIds = input.map((_, index) => index)
  const steps: BubbleStep[] = []
  let comparisons = 0
  let swaps = 0
  let sortedFrom = array.length
  const record = (kind: StepKind, codeLineId: CodeLineId, explanation: string, comparedIndices: number[] = [], swapped = false) => {
    steps.push({ array: [...array], itemIds: [...itemIds], comparedIndices: [...comparedIndices], swapped, explanation, codeLineId, kind, sortedFrom, comparisons, swaps })
  }

  record('start', 'size', `Start with ${array.length} element${array.length === 1 ? '' : 's'}. Sort in ascending order by comparing neighbors.`)
  for (let end = array.length - 1; end > 0; end--) {
    let swappedInPass = false
    record('pass', 'flag', `Start a pass through indices 0 to ${end}. Reset the swapped flag to false.`)
    for (let j = 0; j < end; j++) {
      comparisons++
      const needsSwap = array[j] > array[j + 1]
      record('compare', 'compare', `Compare indices ${j} and ${j + 1}: ${array[j]} ${needsSwap ? '>' : '≤'} ${array[j + 1]}. ${needsSwap ? 'They are out of order; swap next.' : 'Keep their order.'}`, [j, j + 1])
      if (needsSwap) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]]
        ;[itemIds[j], itemIds[j + 1]] = [itemIds[j + 1], itemIds[j]]
        swappedInPass = true
        swaps++
        record('swap', 'swap', `Swap indices ${j} and ${j + 1}. Set swapped to true. The larger value moves right.`, [j, j + 1], true)
      }
    }
    sortedFrom = swappedInPass ? end : 0
    record('pass-end', 'early-exit', swappedInPass
      ? `This pass made swaps. Index ${end} is now in its final position; the next pass stops before it.`
      : 'No swaps in this entire pass: the array is sorted. Exit early.')
    if (!swappedInPass) break
  }
  sortedFrom = 0
  record('done', 'done', array.length < 2 ? 'Fewer than two elements: already sorted, with no comparisons.' : 'Finished. Every element is in ascending order.')
  return steps
}
