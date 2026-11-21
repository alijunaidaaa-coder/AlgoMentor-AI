import type { ViewId } from './routes'
import { VIEW_CRUMBS } from './routes'
import type { ThemeChoice } from './useTheme'
import ThemeToggle from '../ui/ThemeToggle'

export default function TopBar({ view, choice, onTheme, onPalette }: {
  view: ViewId
  choice: ThemeChoice
  onTheme: (choice: ThemeChoice) => void
  onPalette: () => void
}) {
  return (
    <header className="topbar">
      <p className="crumbs"><span>AlgoMentor</span> / {VIEW_CRUMBS[view]}</p>
      <div className="topbar-actions">
        <button type="button" className="command-button" onClick={onPalette}>
          <span>Commands</span>
          <kbd>Ctrl/Cmd+K</kbd>
        </button>
        <ThemeToggle choice={choice} onChange={onTheme} compact />
      </div>
    </header>
  )
}
