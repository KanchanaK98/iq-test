const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const ICONS = {
  home: <path d="M12 2.500 1.500 11.500h3V21a1 1 0 0 0 1 1H10v-6.500h4V22h4.500a1 1 0 0 0 1-1v-9.500h3z" fill="currentColor" />,
  close: <path d="M5 5l14 14M19 5 5 19" {...stroke} />,
  play: <path d="M8 4v16l13-8z" fill="currentColor" stroke="currentColor" strokeWidth="1.500" strokeLinejoin="round" />,
  again: <path d="M19.500 12a7.500 7.500 0 1 1-2.500-5.600M19.500 2.500v5h-5" {...stroke} />,
  next: <path d="M4 12h15M13 5.500l6.500 6.500-6.500 6.500" {...stroke} />,
  chart: <path d="M4 13h4v8H4zM10 3h4v18h-4zM16 8h4v13h-4z" fill="currentColor" />,
  clock: <path d="M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM12 7.500V12l3 2" {...stroke} strokeWidth={2.2} />,
  linkedin: (
    <path fillRule="evenodd" d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM5.500 10v8.500h2.800V10zM6.900 5.300a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200zM10.200 10v8.500H13v-4.400c0-2.300 2.800-2.400 2.800 0v4.400h2.800v-5.200c0-4-4-4.200-5.600-2.200V10z" fill="currentColor" />
  ),
  portfolio: <path d="M3 8h18v12H3zM8.500 8V4.500h7V8M3 13h18M12 11.500v3" {...stroke} strokeWidth={2.2} />,
  medal: (
    <>
      <path d="M5 1.500h5l3 6-4 2zM19 1.500h-5l-3 6 4 2z" fill="currentColor" />
      <circle cx="12" cy="15.500" r="6" {...stroke} />
    </>
  ),
}

/** Decorative: the button or link around it carries the name for screen readers. */
export const Icon = ({ name, size = 24 }: { name: keyof typeof ICONS; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">{ICONS[name]}</svg>
)
