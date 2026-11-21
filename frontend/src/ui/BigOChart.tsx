const SAMPLES = 18

function series(fn: (n: number) => number) {
  return Array.from({ length: SAMPLES }, (_, index) => fn(index + 1))
}

const CURVES = [
  { id: '1', label: 'O(1)', values: series(() => 1) },
  { id: 'logn', label: 'O(log n)', values: series(n => Math.log2(n + 1)) },
  { id: 'n', label: 'O(n)', values: series(n => n) },
  { id: 'n2', label: 'O(n²)', values: series(n => n * n) },
]

export default function BigOChart({ highlight }: { highlight: 'n2' | 'logn' }) {
  const width = 280
  const height = 150
  const padL = 36
  const padB = 28
  const padT = 12
  const padR = 12
  const max = CURVES[3].values[SAMPLES - 1]
  const plotW = width - padL - padR
  const plotH = height - padT - padB
  const point = (value: number, index: number) => {
    const x = padL + (index / (SAMPLES - 1)) * plotW
    const y = padT + plotH - (value / max) * plotH
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }
  const highlighted = highlight === 'n2' ? 'O(n²)' : 'O(log n)'
  return (
    <figure className="bigo-chart">
      <figcaption>Growth comparison. Highlighted curve: {highlighted}. Axes show input size n and relative operations.</figcaption>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Big-O growth chart comparing O(1), O(log n), O(n), and O(n²). ${highlighted} is highlighted for this algorithm.`}>
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} className="axis" />
        <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} className="axis" />
        <text x={padL + plotW / 2} y={height - 6} textAnchor="middle">n</text>
        <text x={12} y={padT + 8} textAnchor="middle">ops</text>
        {CURVES.map(curve => (
          <polyline key={curve.id} points={curve.values.map(point).join(' ')} className={`curve curve-${curve.id}${curve.id === highlight ? ' is-hot' : ''}`} />
        ))}
      </svg>
      <ul>
        {CURVES.map(curve => <li key={curve.id} className={curve.id === highlight ? 'is-hot' : ''}><i className={`swatch curve-key curve-${curve.id}`} aria-hidden="true" />{curve.label}{curve.id === highlight ? ' · this algorithm' : ''}</li>)}
      </ul>
    </figure>
  )
}
