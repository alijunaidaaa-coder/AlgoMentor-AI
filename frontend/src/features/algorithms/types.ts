export interface CodeLine { readonly id: string; readonly text: string }

export interface LessonStep {
  readonly array: readonly number[]
  readonly itemIds: readonly number[]
  readonly kind: string
  readonly codeLineId: string
  readonly explanation: string
  readonly comparedIndices: readonly number[]
  readonly swapped: boolean
  readonly comparisons: number
  readonly swaps: number
  readonly sortedUntil?: number
  readonly minIndex?: number | null
  readonly low?: number
  readonly mid?: number | null
  readonly high?: number
  readonly discardedIndices?: readonly number[]
  readonly foundIndex?: number | null
  readonly target?: number
}
