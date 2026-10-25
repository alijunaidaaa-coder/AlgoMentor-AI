import { useEffect, useState, useSyncExternalStore } from 'react'
import { checkHealth } from './services/api'
import BubbleSortLesson from './features/bubble-sort/BubbleSortLesson'
import AlgorithmLesson from './features/algorithms/AlgorithmLesson'
import AssistantPage from './features/assistant/AssistantPage'
import Sidebar from './app/Sidebar'
import TopBar from './app/TopBar'
import StatusBar from './app/StatusBar'
import MobileTabBar from './app/MobileTabBar'
import HomeView from './app/HomeView'
import CompareView from './app/CompareView'
import ProgressView from './app/ProgressView'
import { useHashRoute } from './app/useHashRoute'
import { useTheme } from './app/useTheme'
import { getActiveLessonHandoff, setHandoff } from './app/handoff'
import { hydrateProgress, markLesson, subscribeProgress, getProgress } from './app/progressStore'
import { isHotkeyView, VIEW_HEADINGS, VIEW_TITLES } from './app/routes'
import CommandPalette from './ui/CommandPalette'
import type { Command } from './ui/CommandPalette'
import ShortcutsOverlay from './ui/ShortcutsOverlay'

type Connection = 'checking' | 'connected' | 'unavailable'

export default function App() {
  const view = useHashRoute()
  const theme = useTheme()
  const progress = useSyncExternalStore(subscribeProgress, getProgress, getProgress)
  const [collapsed, setCollapsed] = useState(false)
  const [palette, setPalette] = useState(false)
  const [help, setHelp] = useState(false)
  const [connection, setConnection] = useState<Connection>('checking')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => { hydrateProgress() }, [])

  useEffect(() => {
    document.title = VIEW_TITLES[view]
    const node = document.getElementById(VIEW_HEADINGS[view])
    if (!node) return
    node.focus()
    node.scrollIntoView({ block: 'start' })
  }, [view])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPalette(true)
        return
      }
      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable
      if (!typing && event.key === '?' && !isHotkeyView(view) && !document.querySelector('[role="dialog"]')) {
        event.preventDefault()
        setHelp(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view])

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timeout = window.setTimeout(() => controller.abort(), 5000)
    checkHealth(controller.signal)
      .then(() => { if (active) setConnection('connected') })
      .catch(() => { if (active) setConnection('unavailable') })
      .finally(() => window.clearTimeout(timeout))
    return () => {
      active = false
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [attempt])

  function go(hash: string) {
    window.location.hash = hash
  }

  const lessonHandoff = getActiveLessonHandoff()
  const commands: Command[] = [
    { id: 'home', label: 'Go to Home', hint: 'Landing', keywords: 'home workspace', run: () => go('#workspace') },
    { id: 'bubble', label: 'Go to Bubble Sort', hint: 'Lesson', keywords: 'sort bubble algorithms', run: () => go('#algorithms') },
    { id: 'selection', label: 'Go to Selection Sort', hint: 'Lesson', keywords: 'sort selection', run: () => go('#selection-sort') },
    { id: 'binary', label: 'Go to Binary Search', hint: 'Lesson', keywords: 'search binary', run: () => go('#binary-search') },
    { id: 'compare', label: 'Go to Compare', hint: 'Lesson', keywords: 'compare side by side', run: () => go('#compare') },
    { id: 'assistant', label: 'Go to AI Mentor', hint: 'Tool', keywords: 'assistant mentor ai', run: () => go('#assistant') },
    { id: 'progress', label: 'Go to Progress', hint: 'Tool', keywords: 'progress badges', run: () => go('#progress') },
    { id: 'theme', label: 'Toggle theme', hint: theme.choice, keywords: 'dark light system theme', run: () => theme.cycle() },
    { id: 'help', label: 'Show keyboard shortcuts', keywords: 'help shortcuts question', run: () => setHelp(true) },
    {
      id: 'ask',
      label: 'Ask mentor about current lesson',
      hint: lessonHandoff ? 'Sends the visible C++' : 'Open a lesson first',
      keywords: 'ask mentor assistant',
      disabled: !lessonHandoff,
      run: () => {
        const data = getActiveLessonHandoff()
        if (!data) return
        setHandoff(data)
        go('#assistant')
      },
    },
  ]

  return (
    <div className={`shell${collapsed ? ' is-collapsed' : ''}`}>
      <a className="skip-link" href="#main">Skip to content</a>
      <Sidebar view={view} collapsed={collapsed} completed={progress.lessons} choice={theme.choice} onToggleCollapse={() => setCollapsed(value => !value)} onTheme={theme.setChoice} onShortcuts={() => setHelp(true)} />
      <TopBar view={view} choice={theme.choice} onTheme={theme.setChoice} onPalette={() => setPalette(true)} />
      <main id="main" className="workspace" tabIndex={-1}>
        {view === 'home' && <HomeView />}
        <div hidden={view !== 'bubble'}>
          <BubbleSortLesson active={view === 'bubble'} onComplete={() => markLesson('bubble')} onShowShortcuts={() => setHelp(true)} />
        </div>
        <div hidden={view !== 'selection'}>
          <AlgorithmLesson algorithm="selection" active={view === 'selection'} onComplete={() => markLesson('selection')} onShowShortcuts={() => setHelp(true)} />
        </div>
        <div hidden={view !== 'binary'}>
          <AlgorithmLesson algorithm="binary" active={view === 'binary'} onComplete={() => markLesson('binary')} onShowShortcuts={() => setHelp(true)} />
        </div>
        {view === 'compare' && <CompareView onShowShortcuts={() => setHelp(true)} />}
        {view === 'assistant' && <AssistantPage />}
        {view === 'progress' && <ProgressView />}
      </main>
      <StatusBar connection={connection} onRetry={() => { setConnection('checking'); setAttempt(value => value + 1) }} />
      <MobileTabBar view={view} />
      {palette && <CommandPalette commands={commands} onClose={() => setPalette(false)} />}
      {help && <ShortcutsOverlay onClose={() => setHelp(false)} />}
    </div>
  )
}
