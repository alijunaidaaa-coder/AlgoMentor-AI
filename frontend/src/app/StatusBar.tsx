import { useSyncExternalStore } from 'react'
import { getProviderMode, subscribeProvider } from './providerStore'
import { getLessonStatus, subscribeLessonStatus } from './lessonStatus'
import ProviderChip from '../ui/ProviderChip'

type Connection = 'checking' | 'connected' | 'unavailable'

const STATUS = {
  checking: 'Checking backend…',
  connected: 'Backend connected',
  unavailable: 'Backend unavailable',
} as const

const HELP = {
  checking: 'Contacting the local API.',
  connected: 'Your workspace can reach the API.',
  unavailable: 'Start the backend on port 8000, then check again.',
} as const

export default function StatusBar({ connection, onRetry }: { connection: Connection; onRetry: () => void }) {
  const mode = useSyncExternalStore(subscribeProvider, getProviderMode, getProviderMode)
  const lesson = useSyncExternalStore(subscribeLessonStatus, getLessonStatus, getLessonStatus)
  return (
    <footer className="statusbar">
      <div className="status-left">
        <p className={`connection-status ${connection}`} role="status" aria-live="polite">
          <span className="status-dot" aria-hidden="true" />
          {STATUS[connection]}
        </p>
        <p className="connection-help">{HELP[connection]}</p>
        <button type="button" disabled={connection === 'checking'} onClick={onRetry}>Check connection</button>
      </div>
      <div className="status-right">
        {lesson && <span className="status-step">{lesson}</span>}
        <ProviderChip mode={mode ?? 'unknown'} />
        <span className="status-brand">AlgoMentor AI</span>
      </div>
    </footer>
  )
}
