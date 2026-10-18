export const MAX_ITEMS = 12

export function validateValues(values: readonly number[]): void {
  if (values.length > MAX_ITEMS || values.some(value => !Number.isSafeInteger(value) || value < -99 || value > 99)) {
    throw new Error('Use at most 12 integers between -99 and 99.')
  }
}

export function parseIntegers(text: string, allowEmpty = false): number[] {
  if (!text.trim()) {
    if (allowEmpty) return []
    throw new Error('Enter 1–12 comma-separated integers between -99 and 99.')
  }
  const tokens = text.split(',')
  if (tokens.some(token => !/^[+-]?\d+$/.test(token.trim()))) {
    throw new Error('Use comma-separated integers. Empty entries and decimals are not allowed.')
  }
  const values = tokens.map(Number)
  validateValues(values)
  return values
}

export function parseTarget(text: string): number {
  if (!/^[+-]?\d+$/.test(text.trim())) throw new Error('Enter a target integer between -99 and 99.')
  const target = Number(text)
  if (!Number.isSafeInteger(target) || target < -99 || target > 99) throw new Error('Enter a target integer between -99 and 99.')
  return target
}
