import type { ThemeChoice } from '../app/useTheme'
import { Icon } from './Icons'

const OPTIONS: { id: ThemeChoice; label: string; icon: 'moon' | 'sun' | 'system' }[] = [
  { id: 'dark', label: 'Dark', icon: 'moon' },
  { id: 'light', label: 'Light', icon: 'sun' },
  { id: 'system', label: 'System', icon: 'system' },
]

export default function ThemeToggle({ choice, onChange, compact = false }: {
  choice: ThemeChoice
  onChange: (choice: ThemeChoice) => void
  compact?: boolean
}) {
  if (compact) {
    const next = choice === 'dark' ? 'light' : choice === 'light' ? 'system' : 'dark'
    const icon = choice === 'dark' ? 'moon' : choice === 'light' ? 'sun' : 'system'
    return (
      <button type="button" className="icon-button" aria-label={`Theme ${choice}. Switch theme.`} onClick={() => onChange(next)}>
        <Icon name={icon} />
      </button>
    )
  }
  return (
    <div className="theme-toggle" role="group" aria-label="Color theme">
      {OPTIONS.map(option => (
        <button key={option.id} type="button" aria-pressed={choice === option.id} onClick={() => onChange(option.id)}>
          <Icon name={option.icon} />
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  )
}
