export interface ProgressData {
  lessons: string[]
  mentor: boolean
  compare: boolean
}

const STORAGE_KEY = 'algomentor-progress'
const EMPTY: ProgressData = { lessons: [], mentor: false, compare: false }

let data: ProgressData = EMPTY
let hydrated = false
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach(listener => listener())
}

function read(): ProgressData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<ProgressData>
    const lessons = Array.isArray(parsed.lessons) ? parsed.lessons.filter(item => typeof item === 'string') : []
    return { lessons, mentor: Boolean(parsed.mentor), compare: Boolean(parsed.compare) }
  } catch {
    return EMPTY
  }
}

function write(next: ProgressData) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch { /* ignore quota / private mode */ }
}

function hydrate() {
  if (hydrated) return
  hydrated = true
  data = read()
}

export function subscribeProgress(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function getProgress(): ProgressData {
  return data
}

export function hydrateProgress() {
  hydrate()
  emit()
}

export function markLesson(id: string) {
  hydrate()
  if (data.lessons.includes(id)) return
  data = { ...data, lessons: [...data.lessons, id] }
  write(data)
  emit()
}

export function markMentorAsked() {
  hydrate()
  if (data.mentor) return
  data = { ...data, mentor: true }
  write(data)
  emit()
}

export function markCompareUsed() {
  hydrate()
  if (data.compare) return
  data = { ...data, compare: true }
  write(data)
  emit()
}

export function resetProgress() {
  hydrated = true
  data = EMPTY
  write(data)
  emit()
}
