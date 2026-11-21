let status = ''
const listeners = new Set<() => void>()

export function getLessonStatus() {
  return status
}

export function subscribeLessonStatus(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function setLessonStatus(next: string) {
  if (status === next) return
  status = next
  listeners.forEach(listener => listener())
}
