import type { ViewId } from './routes'
import { NAV_ITEMS } from './routes'
import type { ThemeChoice } from './useTheme'
import { Icon } from '../ui/Icons'
import ThemeToggle from '../ui/ThemeToggle'

const ICONS = {
  home: 'home',
  bubble: 'bubble',
  selection: 'select',
  binary: 'search',
  compare: 'compare',
  assistant: 'mentor',
  progress: 'progress',
} as const

export default function Sidebar({ view, collapsed, completed, choice, onToggleCollapse, onTheme, onShortcuts }: {
  view: ViewId
  collapsed: boolean
  completed: readonly string[]
  choice: ThemeChoice
  onToggleCollapse: () => void
  onTheme: (choice: ThemeChoice) => void
  onShortcuts: () => void
}) {
  const groups = ['Lessons', 'Tools'] as const
  return (
    <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''}`} aria-label="Workspace">
      <div className="sidebar-top">
        <a className="brand" href="#workspace" aria-label="AlgoMentor AI home">
          <span className="brand-mark" aria-hidden="true">λ</span>
          <span className="brand-name">AlgoMentor <em>AI</em></span>
        </a>
        <button type="button" className="icon-button collapse-button" aria-pressed={collapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={onToggleCollapse}>
          <Icon name="panel" />
        </button>
      </div>
      <nav aria-label="Main navigation">
        {NAV_ITEMS.filter(item => item.group === 'Home').map(item => (
          <a key={item.id} href={item.href} aria-current={view === item.id ? 'page' : undefined} aria-label={item.label} title={item.label}>
            <Icon name="home" />
            <span className="nav-label">{item.label}</span>
          </a>
        ))}
        {groups.map(group => (
          <div key={group} className="nav-group">
            <p className="nav-group-title">{group}</p>
            {NAV_ITEMS.filter(item => item.group === group).map(item => {
              const done = item.lessonId ? completed.includes(item.lessonId) : false
              return (
                <a key={item.id} href={item.href} aria-current={view === item.id ? 'page' : undefined} aria-label={done ? `${item.label}, completed` : item.label} title={item.label}>
                  <Icon name={ICONS[item.id]} />
                  <span className="nav-label">{item.label}</span>
                  {done && <span className="done-mark" aria-hidden="true"><Icon name="check" /></span>}
                </a>
              )
            })}
          </div>
        ))}
      </nav>
      <div className="sidebar-foot">
        <ThemeToggle choice={choice} onChange={onTheme} />
        <button type="button" className="text-button shortcuts-button" onClick={onShortcuts} aria-label="Keyboard shortcuts" title="Keyboard shortcuts">
          <Icon name="book" />
          <span>Keyboard shortcuts</span>
        </button>
        <p className="side-foot-text">Ctrl/Cmd+K commands · ? shortcuts</p>
      </div>
    </aside>
  )
}
