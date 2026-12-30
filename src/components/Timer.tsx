import { useEffect, useState } from 'react'
import { play } from '../lib/sound'

interface Props {
  deadline: number
  limitMs: number
  running: boolean
  onExpire: () => void
}

/** Mount with a new `key` for each question. Freezes when `running` turns false. */
export function Timer({ deadline, limitMs, running, onExpire }: Props) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= deadline) onExpire()
    }, 100)
    return () => clearInterval(id)
    // onExpire only dispatches, so a stale copy is safe.
  }, [deadline, running])

  const left = Math.max(0, deadline - now)
  const seconds = Math.ceil(left / 1000)
  const urgent = running && seconds <= 10
  useEffect(() => {
    if (running && seconds > 0 && seconds <= 5) play('tick')
  }, [running, seconds])

  return (
    <div className={`timer${urgent ? ' urgent' : ''}`}>
      <div className="bar">
        <div style={{ transform: `scaleX(${Math.min(1, left / limitMs)})` }} />
      </div>
      <span role="timer" aria-label={`${seconds} seconds left`}>{seconds}s</span>
      <span className="sr" aria-live="polite">{urgent ? '10 seconds left' : ''}</span>
    </div>
  )
}
