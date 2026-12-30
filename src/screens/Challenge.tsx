import { useState } from 'react'
import type { Update } from '../App'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { MODE_NAMES, ROUND_LENGTH } from '../config'
import type { Challenge as ChallengeLink } from '../game/challenge'
import { dateKey } from '../game/daily'
import type { Save } from '../game/storage'
import { Link } from '../lib/route'
import { Daily } from './Daily'
import { Play } from './Play'

export function Challenge({ challenge, save, update }: { challenge: ChallengeLink; save: Save; update: Update }) {
  const { mode, seed, points } = challenge
  const [started, setStarted] = useState(false)
  // Today's daily has the same questions, so playing it here has to count as the one daily attempt.
  const [isDaily] = useState(() => mode === 'daily' && seed === dateKey() && save.daily.lastDate < seed)

  if (started)
    return isDaily ? (
      <Daily save={save} update={update} target={points} />
    ) : (
      <Play mode={mode} kind="challenge" seed={seed} target={points} save={save} update={update} />
    )

  return (
    <div className="results">
      <Mascot size={150} mood="happy" />
      <h1>Can you beat {points.toLocaleString()} points?</h1>
      <p>
        You get the same {ROUND_LENGTH} questions as your friend ({MODE_NAMES[mode]}).
        {isDaily && ' This also counts as your daily challenge.'}
      </p>
      <button className="primary" onClick={() => setStarted(true)}><Icon name="play" /> Start</button>
      <Link href="/" className="round" aria-label="See the whole game" title="See the whole game"><Icon name="home" /></Link>
      <p className="fine">For fun only. This is not a clinical IQ test.</p>
    </div>
  )
}
