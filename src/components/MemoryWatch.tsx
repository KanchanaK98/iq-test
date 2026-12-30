import { useEffect, useState } from 'react'
import type { Visual } from '../game/types'
import { play } from '../lib/sound'
import { VisualView } from './VisualView'

/** Shows the frames one at a time, then calls `onEnd`. */
export function MemoryWatch({ frames, frameMs, onEnd }: { frames: Visual[]; frameMs: number; onEnd: () => void }) {
  // -1 is a short pause, so the first frame is not missed.
  const [at, setAt] = useState(-1)
  useEffect(() => {
    if (at >= 0) play('show')
    const id = setTimeout(() => (at + 1 < frames.length ? setAt(at + 1) : onEnd()), at < 0 ? 900 : frameMs)
    return () => clearTimeout(id)
  }, [at])
  return (
    <div className="watch">
      <div className="tile" aria-live="assertive">
        {at < 0 ? <span className="number">Ready?</span> : <div key={at} className="frame"><VisualView visual={frames[at]} /></div>}
      </div>
      <div className="dots" aria-hidden="true">
        {frames.map((_, i) => <i key={i} className={i <= at ? 'on' : ''} />)}
      </div>
    </div>
  )
}
