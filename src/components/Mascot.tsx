export type Mood = 'idle' | 'happy' | 'sad'

const MOUTHS: Record<Mood, string> = {
  idle: 'M50 78q10 7 20 0',
  happy: 'M46 74q14 20 28 0z',
  sad: 'M51 83q9-8 18 0',
}

/** Noggin: a round thinker whose bulb lights up when things go well. Decorative only. */
export function Mascot({ mood = 'idle', size = 120 }: { mood?: Mood; size?: number }) {
  return (
    <svg className={`mascot ${mood}`} viewBox="0 0 120 124" width={size} height={size} aria-hidden="true">
      <ellipse className="shadow" cx="60" cy="118" rx="34" ry="5" />
      <g className="body">
        <path d="M60 34q-3-9 2-16" fill="none" stroke="#0b7a70" strokeWidth="5" strokeLinecap="round" />
        <circle className="glow" cx="63" cy="13" r="13" />
        <circle className="bulb" cx="63" cy="13" r="8" />
        <path d="M60 30c32 0 48 20 48 45s-18 39-48 39-48-14-48-39 16-45 48-45z" fill="#12998c" />
        <path d="M27 60c4-13 14-19 25-20" fill="none" stroke="#7fdcd0" strokeWidth="6" strokeLinecap="round" />
        <g className="eyes">
          <circle cx="43" cy="62" r="12" fill="#fff" />
          <circle cx="77" cy="62" r="12" fill="#fff" />
          <circle cx="45" cy="63" r="6" fill="#16252f" />
          <circle cx="75" cy="63" r="6" fill="#16252f" />
        </g>
        <path d={MOUTHS[mood]} fill={mood === 'happy' ? '#16252f' : 'none'} stroke="#16252f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  )
}
