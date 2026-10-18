import test from 'node:test'
import assert from 'node:assert/strict'
import { generateBinarySteps, BINARY_CPP } from '../src/features/binary-search/binarySearch.ts'
import { parseIntegers, parseTarget } from '../src/features/algorithms/input.ts'

function verifySearch(input, target) {
  const original = [...input]
  const steps = generateBinarySteps(Object.freeze(input), target)
  assert.deepEqual(input, original)
  assert.deepEqual(steps, generateBinarySteps(input, target))
  const last = steps.at(-1)
  if (input.includes(target)) {
    assert.equal(last.kind, 'found')
    assert.equal(input[last.foundIndex], target)
    assert.equal(last.foundIndex, last.mid)
  } else {
    assert.equal(last.kind, 'not-found')
    assert.equal(last.foundIndex, null)
    assert.ok(last.low > last.high)
  }
  const iterations = steps.filter(step => step.kind === 'mid').length
  assert.ok(iterations <= (input.length ? Math.floor(Math.log2(input.length)) + 1 : 0))
  for (const [index, step] of steps.entries()) {
    assert.deepEqual(step.array, input)
    assert.deepEqual(step.itemIds, input.map((_, i) => i))
    assert.ok(BINARY_CPP.some(line => line.id === step.codeLineId))
    assert.ok(step.explanation.length > 0)
    assert.equal(step.target, target)
    assert.equal(step.swapped, false)
    assert.equal(step.swaps, 0)
    assert.ok(step.low >= 0 && step.low <= input.length)
    assert.ok(step.high >= -1 && step.high < input.length)
    assert.deepEqual(step.discardedIndices, input.map((_, i) => i).filter(i => i < step.low || i > step.high))
    for (const discarded of step.discardedIndices) assert.notEqual(input[discarded], target)
    if (step.mid !== null) {
      assert.ok(step.mid >= step.low && step.mid <= step.high)
      assert.equal(step.mid, step.low + Math.floor((step.high - step.low) / 2))
    }
    assert.deepEqual(step.comparedIndices, ['compare', 'direction'].includes(step.kind) ? [step.mid] : [])
    if (index === 0) continue
    const previous = steps[index - 1]
    assert.notEqual(step.array, previous.array)
    assert.notEqual(step.discardedIndices, previous.discardedIndices)
    assert.equal(step.comparisons - previous.comparisons, ['compare', 'direction'].includes(step.kind) ? 1 : 0)
    if (step.kind === 'discard') {
      assert.equal(previous.kind, 'direction')
      assert.ok(step.high - step.low < previous.high - previous.low)
      if (input[previous.mid] < target) {
        assert.equal(step.low, previous.mid + 1)
        assert.equal(step.high, previous.high)
        assert.equal(step.codeLineId, 'move-low')
      } else {
        assert.equal(step.high, previous.mid - 1)
        assert.equal(step.low, previous.low)
        assert.equal(step.codeLineId, 'move-high')
      }
    }
  }
}

for (const [input, target] of [[[], 0], [[0], 0], [[0], -1], [[0], 1], [[-99, 0, 99], -99], [[-99, 0, 99], 99], [[-8, -2, 0, 3, 3, 7, 12], 3], [[-8, -2, 0, 3, 3, 7, 12], 4], [[2, 2, 2, 2], 2], [[2, 2, 2, 2], 3], [Array.from({ length: 12 }, (_, i) => i), 11]]) {
  test(`Binary Search correctness and step consistency: ${JSON.stringify(input)}, target ${target}`, () => verifySearch(input, target))
}

test('Binary Search returns a matching index without promising the first duplicate', () => {
  assert.equal(generateBinarySteps([1, 1, 1], 1).at(-1).foundIndex, 1)
})

test('Binary Search rejects unsorted input instead of silently sorting it', () => {
  for (const values of [[2, 1], [1, 3, 2], [0, -1, -1]]) assert.throws(() => generateBinarySteps(values, 1), /sorted in ascending/)
})

test('Binary Search validates array and target values', () => {
  for (const values of [[100], [-100], [NaN], [Infinity], [0.1], Array(13).fill(0)]) assert.throws(() => generateBinarySteps(values, 0))
  for (const target of [NaN, Infinity, 1.1, -100, 100]) assert.throws(() => generateBinarySteps([0], target))
})

test('Binary Search snapshots do not share mutable storage', () => {
  const steps = generateBinarySteps([1, 2, 3], 3)
  steps[0].array[0] = 99
  steps[0].itemIds[0] = 99
  steps[0].discardedIndices.push(0)
  assert.deepEqual(steps[1].array, [1, 2, 3])
  assert.deepEqual(steps[1].itemIds, [0, 1, 2])
  assert.deepEqual(steps[1].discardedIndices, [])
})

test('new lesson parsers handle valid input and explicit empty search arrays', () => {
  assert.deepEqual(parseIntegers(' -99, +0, 2, 2, 99 '), [-99, 0, 2, 2, 99])
  assert.deepEqual(parseIntegers(' ', true), [])
  assert.throws(() => parseIntegers(''))
  assert.equal(parseTarget(' -5 '), -5)
  assert.equal(parseTarget('+0'), 0)
  assert.deepEqual(parseIntegers(Array(12).fill('0').join(',')), Array(12).fill(0))
})

test('new lesson parsers reject invalid entries, counts, and targets', () => {
  for (const value of ['1,,2', '1,', ',1', '1 2', '1.5', '1e1', '0x10', 'NaN', 'Infinity', '-100', '100', Array(13).fill('1').join(',')]) assert.throws(() => parseIntegers(value, true))
  for (const value of ['', ' ', '1,2', '1.5', '1e1', '100', '-100', 'Infinity', '999999999999999999999']) assert.throws(() => parseTarget(value))
})

test('Binary Search exhaustively checks small sorted arrays and present/missing targets', () => {
  for (let length = 0; length <= 4; length++) {
    const seen = new Set()
    for (let mask = 0; mask < 3 ** length; mask++) {
      const values = Array.from({ length }, (_, i) => Math.floor(mask / 3 ** i) % 3 - 1).sort((a, b) => a - b)
      if (seen.has(values.join(','))) continue
      seen.add(values.join(','))
      for (let target = -2; target <= 2; target++) verifySearch(values, target)
    }
  }
})
