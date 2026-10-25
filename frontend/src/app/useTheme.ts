import { useEffect, useState } from 'react'

export type ThemeChoice = 'dark' | 'light' | 'system'
const STORAGE_KEY = 'algomentor-theme'

export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>('dark')
  const [systemDark, setSystemDark] = useState(true)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved === 'dark' || saved === 'light' || saved === 'system') setChoice(saved)
    } catch { /* ignore */ }
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => setSystemDark(media.matches)
    apply()
    media.addEventListener('change', apply)
    setReady(true)
    return () => media.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    const resolved = choice === 'system' ? (systemDark ? 'dark' : 'light') : choice
    document.documentElement.dataset.theme = resolved
    if (!ready) return
    try { localStorage.setItem(STORAGE_KEY, choice) } catch { /* ignore */ }
  }, [choice, systemDark, ready])

  function cycle() {
    setChoice(current => current === 'dark' ? 'light' : current === 'light' ? 'system' : 'dark')
  }

  return { choice, setChoice, cycle }
}
