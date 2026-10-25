import { useEffect, useRef } from 'react'

interface Hotkeys {
  onToggle: () => void
  onPrev: () => void
  onNext: () => void
  onReset: () => void
  onHelp: () => void
}

export function useLessonHotkeys(active: boolean, handlers: Hotkeys) {
  const ref = useRef(handlers)
  ref.current = handlers
  useEffect(() => {
    if (!active) return
    function onKey(event: KeyboardEvent) {
      if (document.querySelector('[role="dialog"]')) return
      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === ' ' || event.key === 'Spacebar') {
        if (tag === 'BUTTON') return
        event.preventDefault()
        ref.current.onToggle()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        ref.current.onPrev()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        ref.current.onNext()
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault()
        ref.current.onReset()
      } else if (event.key === '?') {
        event.preventDefault()
        ref.current.onHelp()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active])
}
