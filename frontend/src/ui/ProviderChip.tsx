import { LIVE_PROVIDER_LABELS } from './providerLabels.ts'

export type ChipMode = 'unknown' | 'demo' | 'nebius' | 'gemini'

export default function ProviderChip({ mode }: { mode: ChipMode }) {
  if (mode === 'nebius' || mode === 'gemini') {
    const label = LIVE_PROVIDER_LABELS[mode]
    return <span className="provider-chip is-live" aria-label={`Provider: ${label}`}>{label}</span>
  }
  if (mode === 'demo') return <span className="provider-chip is-demo" aria-label="Provider: DEMO">DEMO</span>
  return <span className="provider-chip is-idle" aria-label="Provider: not yet used"><span className="provider-long">Provider: not yet used </span><strong>DEMO</strong></span>
}
