export default function Mascot({ mood = 'idle' }: { mood?: 'idle' | 'cheer' }) {
  return (
    <svg className={`mascot ${mood === 'cheer' ? 'is-cheer' : ''}`} viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">
      <rect x="10" y="14" width="52" height="44" rx="14" fill="var(--panel-2)" stroke="var(--accent)" strokeWidth="2" />
      <rect x="32" y="6" width="8" height="10" rx="3" fill="var(--accent)" />
      <circle cx="32" cy="8" r="3" fill="var(--accent-2)" />
      <circle cx="27" cy="34" r="4" fill="var(--text)" />
      <circle cx="45" cy="34" r="4" fill="var(--text)" />
      <circle cx="28.2" cy="32.8" r="1.3" fill="var(--bg)" />
      <circle cx="46.2" cy="32.8" r="1.3" fill="var(--bg)" />
      <path d={mood === 'cheer' ? 'M26 44c4 6 16 6 20 0' : 'M28 46h16'} fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M18 58h8M46 58h8" stroke="var(--text-dim)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
