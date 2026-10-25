import { useEffect, useRef, useState } from 'react'

export interface Command {
  id: string
  label: string
  hint?: string
  keywords: string
  disabled?: boolean
  run: () => void
}

export default function CommandPalette({ commands, onClose }: { commands: readonly Command[]; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const dialog = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const filtered = commands.filter(command => `${command.label} ${command.keywords}`.toLowerCase().includes(query.trim().toLowerCase()))
  const active = filtered.length === 0 ? 0 : Math.min(cursor, filtered.length - 1)
  const filteredRef = useRef(filtered)
  const activeRef = useRef(active)
  filteredRef.current = filtered
  activeRef.current = active

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    input.current?.focus()
    function onKey(event: KeyboardEvent) {
      const list = filteredRef.current
      const current = activeRef.current
      if (event.key === 'Escape') { event.preventDefault(); closeRef.current(); return }
      if (event.key === 'ArrowDown') { event.preventDefault(); setCursor(Math.min(Math.max(list.length - 1, 0), current + 1)); return }
      if (event.key === 'ArrowUp') { event.preventDefault(); setCursor(Math.max(0, current - 1)); return }
      if (event.key === 'Enter') {
        event.preventDefault()
        const command = list[current]
        if (command && !command.disabled) { command.run(); closeRef.current() }
        return
      }
      if (event.key !== 'Tab' || !dialog.current) return
      const items = [...dialog.current.querySelectorAll<HTMLElement>('input, button:not(:disabled)')]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); previous?.focus() }
  }, [])

  return (
    <div className="overlay" onMouseDown={event => { if (event.target === event.currentTarget) closeRef.current() }}>
      <div className="palette" ref={dialog} role="dialog" aria-modal="true" aria-label="Command palette">
        <input ref={input} value={query} onChange={event => { setQuery(event.target.value); setCursor(0) }} placeholder="Jump to a view, toggle theme…" aria-controls="command-list" aria-activedescendant={filtered[active] ? `command-${filtered[active].id}` : undefined} />
        <ul id="command-list" role="listbox" aria-label="Commands">
          {filtered.length === 0 && <li className="palette-empty">No matching commands</li>}
          {filtered.map((command, index) => (
            <li key={command.id} id={`command-${command.id}`} role="option" aria-selected={index === active} aria-disabled={command.disabled || undefined}>
              <button type="button" disabled={command.disabled} className={index === active ? 'is-active' : ''} onMouseEnter={() => setCursor(index)} onClick={() => { if (!command.disabled) { command.run(); closeRef.current() } }}>
                <span>{command.label}</span>
                {command.hint && <small>{command.hint}</small>}
              </button>
            </li>
          ))}
        </ul>
        <p className="palette-hint">↑↓ choose · Enter open · Esc close</p>
      </div>
    </div>
  )
}
