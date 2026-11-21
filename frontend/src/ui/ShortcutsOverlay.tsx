import { useEffect, useRef } from 'react'

const SHORTCUTS = [
  ['Space', 'Play or pause the active lesson'],
  ['←', 'Previous step'],
  ['→', 'Next step'],
  ['R', 'Reset the loaded walkthrough'],
  ['Ctrl/Cmd+K', 'Open the command palette'],
  ['?', 'Show these shortcuts'],
  ['Esc', 'Close this overlay or the palette'],
]

export default function ShortcutsOverlay({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    dialog.current?.querySelector<HTMLElement>('button')?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') { event.preventDefault(); closeRef.current(); return }
      if (event.key !== 'Tab' || !dialog.current) return
      const items = [...dialog.current.querySelectorAll<HTMLElement>('button')]
      if (!items.length) return
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus() }
      else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); previous?.focus() }
  }, [])
  return (
    <div className="overlay" onMouseDown={event => { if (event.target === event.currentTarget) closeRef.current() }}>
      <div className="shortcuts" ref={dialog} role="dialog" aria-modal="true" aria-labelledby="shortcuts-title">
        <div className="shortcuts-head">
          <h2 id="shortcuts-title">Keyboard shortcuts</h2>
          <button type="button" onClick={() => closeRef.current()}>Close</button>
        </div>
        <ul>
          {SHORTCUTS.map(([key, help]) => <li key={key}><kbd>{key}</kbd><span>{help}</span></li>)}
        </ul>
        <p className="lesson-note">Shortcuts stay quiet while you type in a field, and Space does not override a focused button.</p>
      </div>
    </div>
  )
}
