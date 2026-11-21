import { useEffect, useSyncExternalStore } from 'react'
import { getProgress, hydrateProgress, resetProgress, subscribeProgress } from './progressStore'
import Badge, { BADGES } from '../ui/Badge'
import Mascot from '../ui/Mascot'

const LESSONS = [
  { id: 'bubble', label: 'Bubble Sort', href: '#algorithms' },
  { id: 'selection', label: 'Selection Sort', href: '#selection-sort' },
  { id: 'binary', label: 'Binary Search', href: '#binary-search' },
]

export default function ProgressView() {
  const progress = useSyncExternalStore(subscribeProgress, getProgress, getProgress)
  useEffect(() => { hydrateProgress() }, [])
  const done = LESSONS.filter(lesson => progress.lessons.includes(lesson.id)).length
  const ratio = Math.round((done / LESSONS.length) * 100)
  return (
    <section className="progress-view" aria-labelledby="progress-title">
      <div className="progress-head">
        <Mascot mood={done === LESSONS.length ? 'cheer' : 'idle'} />
        <div>
          <p className="eyebrow">Tools</p>
          <h1 id="progress-title" tabIndex={-1}>Progress</h1>
          <p className="lede">Lessons count as complete the first time playback reaches the last step of a loaded input. Stored only in this browser.</p>
        </div>
      </div>
      <div className="progress-meter">
        <div className="meter-label"><span>{done} of {LESSONS.length} lessons</span><span>{ratio}%</span></div>
        <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={3} aria-valuenow={done} aria-label="Lessons completed">
          <span style={{ width: `${ratio}%` }} />
        </div>
      </div>
      <ul className="progress-list">
        {LESSONS.map(lesson => {
          const complete = progress.lessons.includes(lesson.id)
          return <li key={lesson.id}><a href={lesson.href}>{lesson.label}</a><span>{complete ? 'Complete' : 'Not yet'}</span></li>
        })}
        <li><a href="#assistant">AI Mentor</a><span>{progress.mentor ? 'Response received' : 'Not yet'}</span></li>
        <li><a href="#compare">Compare</a><span>{progress.compare ? 'Visited' : 'Not yet'}</span></li>
      </ul>
      <h2>Badges</h2>
      <div className="badge-grid">
        {BADGES.map(badge => <Badge key={badge.id} name={badge.name} description={badge.description} earned={badge.earned(progress)} />)}
      </div>
      <button type="button" className="btn-secondary" onClick={() => { if (window.confirm('Reset all progress and badges on this browser?')) resetProgress() }}>Reset progress</button>
    </section>
  )
}
