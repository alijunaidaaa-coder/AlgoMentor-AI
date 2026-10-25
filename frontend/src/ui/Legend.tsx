export interface LegendItem { id: string; label: string; swatch: string }

export default function Legend({ items, text }: { items: readonly LegendItem[]; text: string }) {
  return (
    <div className="legend-block">
      <ul className="legend-list">
        {items.map(item => (
          <li key={item.id}><i className={`swatch swatch-${item.swatch}`} aria-hidden="true" />{item.label}</li>
        ))}
      </ul>
      <p className="array-legend">{text}</p>
    </div>
  )
}
