export interface Preset { id: string; label: string; onSelect: () => void }

export default function PresetBar({ label, presets }: { label: string; presets: readonly Preset[] }) {
  return (
    <div className="preset-bar" role="group" aria-label={label}>
      {presets.map(preset => (
        <button key={preset.id} type="button" onClick={preset.onSelect}>{preset.label}</button>
      ))}
    </div>
  )
}
