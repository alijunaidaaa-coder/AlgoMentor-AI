export function Icon({ name }: { name: 'home' | 'bubble' | 'select' | 'search' | 'compare' | 'mentor' | 'progress' | 'sun' | 'moon' | 'system' | 'check' | 'panel' | 'warn' | 'spark' | 'book' }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {name === 'home' && <path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />}
      {name === 'bubble' && <path d="M5 16h3M10 12h4M16 8h3M7 19V8M14 19V5M19 19v-7" />}
      {name === 'select' && <path d="M5 7h14M5 12h9M5 17h6M16 15l2 2 3-4" />}
      {name === 'search' && <path d="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm6-1 3 3" />}
      {name === 'compare' && <path d="M8 5v14M16 5v14M4 9h4M16 9h4M4 15h4M16 15h4" />}
      {name === 'mentor' && <path d="M6 18V7l6-3 6 3v11M9 18v-4h6v4" />}
      {name === 'progress' && <path d="M5 19V10M12 19V5M19 19v-7" />}
      {name === 'sun' && <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />}
      {name === 'moon' && <path d="M16 3a8 8 0 1 0 5 13 7 7 0 0 1-5-13Z" />}
      {name === 'system' && <path d="M4 5h16v10H4zM8 19h8M12 15v4" />}
      {name === 'check' && <path d="m5 12 5 5 9-10" />}
      {name === 'panel' && <path d="M4 5h16v14H4zM10 5v14" />}
      {name === 'warn' && <path d="M12 4 3 19h18L12 4ZM12 10v4M12 17h.01" />}
      {name === 'spark' && <path d="M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3" />}
      {name === 'book' && <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v16H7.5A2.5 2.5 0 0 0 5 21.5zM5 5.5V21" />}
    </svg>
  )
}
