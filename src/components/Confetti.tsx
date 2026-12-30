import { useState } from 'react'

const COLOURS = ['#ffb81c', '#12998c', '#e2574c', '#5b8def', '#7fdcd0']

/** Drawn with CSS only. Hidden for players who ask for reduced motion. */
export function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 48 }, (_, i) => ({
      left: `${Math.random() * 100}%`,
      background: COLOURS[i % COLOURS.length],
      animationDelay: `${Math.random() * 0.8}s`,
      animationDuration: `${2 + Math.random() * 1.6}s`,
    })),
  )
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((style, i) => <i key={i} style={style} />)}
    </div>
  )
}
