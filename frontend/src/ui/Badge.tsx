import type { ProgressData } from '../app/progressStore'

export interface BadgeDef {
  id: string
  name: string
  description: string
  earned: (progress: ProgressData) => boolean
}

export const BADGES: readonly BadgeDef[] = [
  { id: 'first', name: 'First Step', description: 'Complete any lesson walkthrough.', earned: progress => progress.lessons.length > 0 },
  { id: 'sorter', name: 'Sorter', description: 'Complete Bubble Sort and Selection Sort.', earned: progress => progress.lessons.includes('bubble') && progress.lessons.includes('selection') },
  { id: 'searcher', name: 'Searcher', description: 'Complete Binary Search.', earned: progress => progress.lessons.includes('binary') },
  { id: 'full', name: 'Full Set', description: 'Complete all three lessons.', earned: progress => ['bubble', 'selection', 'binary'].every(id => progress.lessons.includes(id)) },
  { id: 'curious', name: 'Curious', description: 'Receive a first AI mentor response.', earned: progress => progress.mentor },
  { id: 'side', name: 'Side by Side', description: 'Visit Compare.', earned: progress => progress.compare },
]

export default function Badge({ name, description, earned }: { name: string; description: string; earned: boolean }) {
  return (
    <article className={`badge-card ${earned ? 'is-earned' : 'is-locked'}`} aria-label={`${name} badge, ${earned ? 'earned' : 'locked'}. ${description}`}>
      <svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">
        <circle cx="32" cy="28" r="16" fill={earned ? 'var(--panel-2)' : 'transparent'} stroke={earned ? 'var(--accent)' : 'var(--border)'} strokeWidth="2" />
        <path d="M24 42 22 58l10-6 10 6-2-16" fill="none" stroke={earned ? 'var(--accent-2)' : 'var(--border)'} strokeWidth="2" />
        {earned ? <path d="m24 28 6 6 12-12" fill="none" stroke="var(--success)" strokeWidth="2.4" strokeLinecap="round" /> : <path d="M26 28h12M32 22v12" stroke="var(--text-dim)" strokeWidth="2" strokeLinecap="round" />}
      </svg>
      <h3>{name}</h3>
      <p>{description}</p>
      <span className="badge-state">{earned ? 'Earned' : 'Locked'}</span>
    </article>
  )
}
