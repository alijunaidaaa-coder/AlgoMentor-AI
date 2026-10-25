export default function Scrubber({ index, total, onScrub }: { index: number; total: number; onScrub: (index: number) => void }) {
  const max = Math.max(0, total - 1)
  const label = `Step ${index + 1} of ${total}`
  return (
    <label className="scrubber">
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={max}
        value={Math.min(index, max)}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={index}
        aria-valuetext={label}
        onChange={event => onScrub(Number(event.target.value))}
      />
    </label>
  )
}
