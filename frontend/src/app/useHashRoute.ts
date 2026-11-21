import { useEffect, useState } from 'react'
import { viewFromHash } from './routes'
import type { ViewId } from './routes'

export function useHashRoute(): ViewId {
  const [view, setView] = useState<ViewId>(() => viewFromHash(window.location.hash))
  useEffect(() => {
    const sync = () => setView(viewFromHash(window.location.hash))
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  return view
}
