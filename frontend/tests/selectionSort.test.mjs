import test from 'node:test'
import assert from 'node:assert/strict'
import { generateSelectionSteps, SELECTION_CPP } from '../src/features/selection-sort/selectionSort.ts'

for (const input of [[], [0], [2, 1], [-3, 0, -1, 2], [5, -2, 0, 5, 1], [1, 2, 3], [3, 2, 1], [2, 2, 2], [-99, 99, -99], Array.from({ length: 12 }, (_, i) => 12 - i)]) {
  test(`Selection Sort correctness and step consistency: ${JSON.stringify(input)}`, () => {
    const original = [...input]
    const steps = generateSelectionSteps(Object.freeze(input))
    const sorted = [...input].sort((a, b) => a - b)
    assert.deepEqual(input, original)
    assert.deepEqual(steps, generateSelectionSteps(input))
    assert.deepEqual(steps.at(-1).array, sorted)
    assert.equal(steps.at(-1).kind, 'done')
    assert.equal(steps.at(-1).sortedUntil, input.length)
    assert.equal(steps.at(-1).comparisons, input.length < 2 ? 0 : input.length * (input.length - 1) / 2)
    assert.ok(steps.at(-1).swaps <= Math.max(0, input.length - 1))
    for (const [index, step] of steps.entries()) {
      assert.ok(SELECTION_CPP.some(line => line.id === step.codeLineId))
      assert.ok(step.explanation.length > 0)
      assert.equal(step.swapped, step.kind === 'swap')
      assert.deepEqual([...step.itemIds].sort((a, b) => a - b), input.map((_, i) => i))
      step.itemIds.forEach((id, i) => assert.equal(step.array[i], input[id]))
      assert.deepEqual(step.array.slice(0, step.sortedUntil), sorted.slice(0, step.sortedUntil))
      if (step.minIndex !== null) assert.ok(step.minIndex >= step.sortedUntil && step.minIndex < input.length)
      for (const position of step.comparedIndices) assert.ok(position >= step.sortedUntil && position < input.length)
      if (step.kind === 'compare') {
        const [min, candidate] = step.comparedIndices
        assert.equal(min, step.minIndex)
        assert.ok(min < candidate)
        assert.equal(step.array[min], Math.min(...step.array.slice(step.sortedUntil, candidate)))
      }
      if (index === 0) continue
      const previous = steps[index - 1]
      assert.notEqual(step.array, previous.array)
      assert.notEqual(step.itemIds, previous.itemIds)
      assert.equal(step.comparisons - previous.comparisons, step.kind === 'compare' ? 1 : 0)
      assert.equal(step.swaps - previous.swaps, step.swapped ? 1 : 0)
      const expected = [...previous.array]
      if (step.swapped) {
        const [left, right] = step.comparedIndices
        assert.equal(left, step.sortedUntil)
        assert.equal(expected[right], Math.min(...expected.slice(left)))
        ;[expected[left], expected[right]] = [expected[right], expected[left]]
        assert.equal(step.minIndex, left)
      }
      assert.deepEqual(step.array, expected)
    }
  })
}

test('Selection Sort still scans sorted input, but avoids unnecessary swaps', () => {
  for (const input of [[1, 2, 3, 4], [2, 2, 2, 2]]) {
    const last = generateSelectionSteps(input).at(-1)
    assert.equal(last.comparisons, 6)
    assert.equal(last.swaps, 0)
  }
})

test('Selection Sort demonstrates non-stability and independent snapshots', () => {
  const steps = generateSelectionSteps([2, 2, 1])
  assert.deepEqual(steps.at(-1).itemIds, [2, 1, 0])
  steps[0].array[0] = 99
  steps[0].itemIds[0] = 99
  assert.deepEqual(steps[1].array, [2, 2, 1])
  assert.deepEqual(steps[1].itemIds, [0, 1, 2])
})

test('Selection Sort rejects invalid generator input', () => {
  for (const input of [[NaN], [Infinity], [0.5], [100], [-100], Array(13).fill(1)]) assert.throws(() => generateSelectionSteps(input))
})

test('Selection Sort exhaustively sorts small arrays', () => {
  for (let length = 0; length <= 5; length++) {
    for (let mask = 0; mask < 3 ** length; mask++) {
      const values = Array.from({ length }, (_, i) => Math.floor(mask / 3 ** i) % 3 - 1)
      assert.deepEqual(generateSelectionSteps(values).at(-1).array, [...values].sort((a, b) => a - b))
    }
  }
})
