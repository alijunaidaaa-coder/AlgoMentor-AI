export type ProviderMode = 'demo' | 'nebius' | 'gemini'

let mode: ProviderMode | null = null
const listeners = new Set<() => void>()

export function getProviderMode(): ProviderMode | null {
  return mode
}

export function subscribeProvider(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function setProviderMode(next: ProviderMode) {
  if (mode === next) return
  mode = next
  listeners.forEach(listener => listener())
}
