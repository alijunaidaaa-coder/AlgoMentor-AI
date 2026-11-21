export interface StatItem { label: string; value: string | number }

export default function StatsStrip({ items }: { items: readonly StatItem[] }) {
  return (
    <dl className="stat-strip">
      {items.map(item => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
