import test from 'node:test'
import assert from 'node:assert/strict'
import { CPP_LINES, generateBubbleSteps, parseArrayInput } from '../src/features/bubble-sort/bubbleSort.ts'

const cases = [[], [7], [2, 1], [1, 2, 3, 4], [4, 3, 2, 1], [-3, 0, -1, 2], [5, -2, 0, 5, 1], [2, 2, 2], [0, 0], [-99, 99, -99]]
for (const input of cases) {
  test(`sorts ${JSON.stringify(input)} without mutating input`, () => {
    const original = [...input]
    const steps = generateBubbleSteps(Object.freeze(input))
    assert.deepEqual(input, original)
    assert.deepEqual(steps.at(-1).array, [...input].sort((a, b) => a - b))
    assert.equal(steps.at(-1).kind, 'done')
    assert.deepEqual(steps, generateBubbleSteps(input))
    for (const [index, step] of steps.entries()) {
      assert.ok(CPP_LINES.some(line => line.id === step.codeLineId))
      assert.ok(step.explanation.length > 0)
      assert.equal(step.swapped, step.kind === 'swap')
      assert.equal(step.array.length, input.length)
      assert.deepEqual([...step.itemIds].sort((a, b) => a - b), input.map((_, i) => i))
      step.itemIds.forEach((id, position) => assert.equal(step.array[position], input[id]))
      assert.deepEqual(step.array.slice(step.sortedFrom), [...input].sort((a, b) => a - b).slice(step.sortedFrom))
      for (const position of step.comparedIndices) assert.ok(position >= 0 && position < input.length)
      if (step.kind === 'compare' || step.kind === 'swap') {
        assert.equal(step.comparedIndices.length, 2)
        assert.equal(step.comparedIndices[1], step.comparedIndices[0] + 1)
      } else assert.deepEqual(step.comparedIndices, [])
      if (index > 0) {
        const previous = steps[index - 1]
        assert.notEqual(step.array, previous.array)
        assert.equal(step.comparisons - previous.comparisons, step.kind === 'compare' ? 1 : 0)
        assert.equal(step.swaps - previous.swaps, step.swapped ? 1 : 0)
        const expected = [...previous.array]
        if (step.swapped) {
          assert.equal(previous.kind, 'compare')
          const [left, right] = step.comparedIndices
          assert.ok(expected[left] > expected[right])
          ;[expected[left], expected[right]] = [expected[right], expected[left]]
        }
        assert.deepEqual(step.array, expected)
      }
    }
  })
}

test('sorted and equal arrays exit after one pass with n-1 comparisons and no swaps', () => {
  for (const input of [[-2, 0, 3, 3], [4, 4, 4, 4]]) {
    const steps = generateBubbleSteps(input)
    assert.equal(steps.filter(step => step.kind === 'pass').length, 1)
    assert.equal(steps.at(-1).comparisons, input.length - 1)
    assert.equal(steps.at(-1).swaps, 0)
    assert.match(steps.at(-2).explanation, /Exit early/)
  }
})

test('reverse sorted input makes exactly n(n-1)/2 comparisons and swaps', () => {
  const input = Array.from({ length: 12 }, (_, i) => 12 - i)
  const last = generateBubbleSteps(input).at(-1)
  assert.equal(last.comparisons, 66)
  assert.equal(last.swaps, 66)
})

test('duplicates retain stable identity order', () => {
  const last = generateBubbleSteps([2, 1, 2, 1]).at(-1)
  assert.deepEqual(last.itemIds, [1, 3, 0, 2])
})

test('snapshots do not share mutable arrays', () => {
  const steps = generateBubbleSteps([3, 2, 1])
  steps[0].array[0] = 99
  steps[0].itemIds[0] = 99
  assert.deepEqual(steps[1].array, [3, 2, 1])
  assert.deepEqual(steps[1].itemIds, [0, 1, 2])
})

test('input parser accepts signed integers, whitespace, zero, and duplicates', () => {
  assert.deepEqual(parseArrayInput(' +2, -99, 0, 2, 99 '), [2, -99, 0, 2, 99])
  assert.deepEqual(parseArrayInput('0'), [0])
})

for (const text of ['', ' ', '1,,2', '1,', ',1', '1.5,2', '1e2', '0x10', 'NaN', 'Infinity', '1 2', '100', '-100', '999999999999999999999', Array(13).fill('1').join(',')]) {
  test(`rejects invalid input ${JSON.stringify(text)}`, () => assert.throws(() => parseArrayInput(text)))
}

test('generator rejects unsupported values and oversized arrays', () => {
  for (const input of [[NaN], [Infinity], [1.5], [100], [-100], Array(13).fill(0)]) {
    assert.throws(() => generateBubbleSteps(input))
  }
})

test('exhaustive small arrays agree with numeric sorting', () => {
  for (let length = 0; length <= 5; length++) {
    for (let mask = 0; mask < 3 ** length; mask++) {
      const values = Array.from({ length }, (_, i) => Math.floor(mask / 3 ** i) % 3 - 1)
      assert.deepEqual(generateBubbleSteps(values).at(-1).array, [...values].sort((a, b) => a - b))
    }
  }
})
