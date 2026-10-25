export type ViewId = 'home' | 'bubble' | 'selection' | 'binary' | 'compare' | 'assistant' | 'progress'
export type LessonId = 'bubble' | 'selection' | 'binary'

export interface NavItem {
  id: ViewId
  href: string
  label: string
  short: string
  group: 'Home' | 'Lessons' | 'Tools'
  lessonId?: LessonId
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'home', href: '#workspace', label: 'Home', short: 'Home', group: 'Home' },
  { id: 'bubble', href: '#algorithms', label: 'Bubble Sort', short: 'Bubble', group: 'Lessons', lessonId: 'bubble' },
  { id: 'selection', href: '#selection-sort', label: 'Selection Sort', short: 'Select', group: 'Lessons', lessonId: 'selection' },
  { id: 'binary', href: '#binary-search', label: 'Binary Search', short: 'Binary', group: 'Lessons', lessonId: 'binary' },
  { id: 'compare', href: '#compare', label: 'Compare', short: 'Compare', group: 'Lessons' },
  { id: 'assistant', href: '#assistant', label: 'AI Mentor', short: 'Mentor', group: 'Tools' },
  { id: 'progress', href: '#progress', label: 'Progress', short: 'Badges', group: 'Tools' },
]

export const VIEW_TITLES: Record<ViewId, string> = {
  home: 'AlgoMentor AI',
  bubble: 'Bubble Sort · AlgoMentor AI',
  selection: 'Selection Sort · AlgoMentor AI',
  binary: 'Binary Search · AlgoMentor AI',
  compare: 'Compare · AlgoMentor AI',
  assistant: 'AI Mentor · AlgoMentor AI',
  progress: 'Progress · AlgoMentor AI',
}

export const VIEW_HEADINGS: Record<ViewId, string> = {
  home: 'home-title',
  bubble: 'bubble-title',
  selection: 'selection-title',
  binary: 'binary-title',
  compare: 'compare-title',
  assistant: 'assistant-title',
  progress: 'progress-title',
}

export const VIEW_CRUMBS: Record<ViewId, string> = {
  home: 'Home',
  bubble: 'Lessons / Bubble Sort',
  selection: 'Lessons / Selection Sort',
  binary: 'Lessons / Binary Search',
  compare: 'Lessons / Compare',
  assistant: 'Tools / AI Mentor',
  progress: 'Tools / Progress',
}

export function viewFromHash(hash: string): ViewId {
  switch (hash) {
    case '#algorithms': return 'bubble'
    case '#selection-sort': return 'selection'
    case '#binary-search': return 'binary'
    case '#compare': return 'compare'
    case '#assistant': return 'assistant'
    case '#progress': return 'progress'
    default: return 'home'
  }
}

export function isHotkeyView(view: ViewId): boolean {
  return view === 'bubble' || view === 'selection' || view === 'binary' || view === 'compare'
}
