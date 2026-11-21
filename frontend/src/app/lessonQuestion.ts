export function lessonQuestion(step: { comparedIndices?: readonly number[]; mid?: number | null }): string | undefined {
  if (step.comparedIndices && step.comparedIndices.length >= 2) {
    const [left, right] = step.comparedIndices
    return `Why is index ${left} compared with index ${right} at this step?`
  }
  if (typeof step.mid === 'number') return `Why is index ${step.mid} compared with the target at this step?`
  return undefined
}
