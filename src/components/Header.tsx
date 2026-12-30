import { useState } from 'react'
import { GAME_NAME } from '../config'
import { Link } from '../lib/route'

interface Props {
  playing: boolean
  /** Where the game name leads. */
  home: string
  muted: boolean
  onMute: (muted: boolean) => void
  onTheme: (theme: 'light' | 'dark') => void
}

export function Header({ playing, home, muted, onMute, onTheme }: Props) {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const other = theme === 'dark' ? 'light' : 'dark'
  const toggle = () => {
    document.documentElement.dataset.theme = other
    setTheme(other)
    onTheme(other)
  }
  return (
    <header className="top">
      {/* Not a link during a round, so a stray tap cannot lose it. */}
      {playing ? <span className="brand">{GAME_NAME}</span> : <Link href={home} className="brand">{GAME_NAME}</Link>}
      <button className="icon push" onClick={() => onMute(!muted)} aria-label={muted ? 'Turn sound on' : 'Mute sound'}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          <path d="M3 9v6h4l6 5V4L7 9z" />
          <path d={muted ? 'M16 9l6 6M22 9l-6 6' : 'M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <button className="icon" onClick={toggle} aria-label={`Switch to ${other} mode`}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          {theme === 'dark' ? (
            <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM4.2 5.6l1.4-1.4 2.8 2.8L7 8.4zM15.600 17l1.400-1.400 2.800 2.800-1.400 1.400zM4.200 18.400 7 15.600 8.400 17l-2.800 2.800zM15.600 7l2.800-2.800 1.400 1.400L17 8.400z" />
          ) : (
            <path d="M20.500 14.500A9 9 0 0 1 9.500 3.500a9 9 0 1 0 11 11z" />
          )}
        </svg>
      </button>
    </header>
  )
}
