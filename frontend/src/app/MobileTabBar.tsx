import type { ViewId } from './routes'
import { NAV_ITEMS } from './routes'
import { Icon } from '../ui/Icons'

const ICONS = {
  home: 'home',
  bubble: 'bubble',
  selection: 'select',
  binary: 'search',
  compare: 'compare',
  assistant: 'mentor',
  progress: 'progress',
} as const

export default function MobileTabBar({ view }: { view: ViewId }) {
  return (
    <nav className="tabbar" aria-label="Mobile">
      {NAV_ITEMS.map(item => (
        <a key={item.id} href={item.href} aria-current={view === item.id ? 'page' : undefined} aria-label={item.label}>
          <Icon name={ICONS[item.id]} />
          <span>{item.short}</span>
        </a>
      ))}
    </nav>
  )
}
