import { useEffect, useRef } from 'react'
import { highlightLine } from './cppHighlight'

export default function CodePanel({ lines, activeId, label, note }: {
  lines: readonly { id: string; text: string }[]
  activeId: string
  label: string
  note: string
}) {
  const ref = useRef<HTMLPreElement>(null)
  useEffect(() => {
    const root = ref.current
    const node = root?.querySelector<HTMLElement>('.active-code-line')
    if (!root || !node || !root.offsetParent) return
    const delta = node.getBoundingClientRect().top - root.getBoundingClientRect().top
    if (delta < 0) root.scrollTop += delta
    else if (delta + node.offsetHeight > root.clientHeight) root.scrollTop += delta + node.offsetHeight - root.clientHeight
  }, [activeId])
  return (
    <div className="code-panel">
      <h3>C++ reference</h3>
      <p className="lesson-note">{note}</p>
      <pre ref={ref} tabIndex={0} aria-label={label}>
        <code>
          {lines.map((line, number) => (
            <span key={line.id} className={`cpp-line${line.id === activeId ? ' active-code-line' : ''}`} aria-current={line.id === activeId ? 'step' : undefined}>
              <span className="code-number" aria-hidden="true">{number + 1}</span>
              {highlightLine(line.text).map((token, index) => <span key={index} className={token.kind === 'plain' ? undefined : `syn syn-${token.kind}`}>{token.text}</span>)}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
