function count() {
  return 5 + Math.floor(Math.random() * 4)
}

function value() {
  return Math.floor(Math.random() * 199) - 99
}

function sample(): number[] {
  return Array.from({ length: count() }, value)
}

export function presetRandom(): string {
  return sample().join(', ')
}

export function presetSorted(): string {
  return sample().sort((a, b) => a - b).join(', ')
}

export function presetReversed(): string {
  return sample().sort((a, b) => b - a).join(', ')
}

export function presetDuplicates(): string {
  const values = sample()
  values[1] = values[0]
  if (values.length > 3) values[3] = values[2]
  return values.join(', ')
}

export function presetNearlySorted(): string {
  const values = sample().sort((a, b) => a - b)
  const left = 1
  const right = Math.min(values.length - 1, 2)
  const swap = values[left]
  values[left] = values[right]
  values[right] = swap
  return values.join(', ')
}

export function presetBinaryDuplicates(): string {
  const values = Array.from({ length: 6 }, () => Math.floor(Math.random() * 61) - 30)
  values[2] = values[1]
  values.sort((a, b) => a - b)
  return values.join(', ')
}
