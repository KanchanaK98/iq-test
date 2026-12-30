import { useEffect, useRef } from 'react'
import { Confetti } from '../components/Confetti'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { Share } from '../components/Share'
import { ShapeTile } from '../components/VisualView'
import { CATEGORY_NAMES, IQ_RANGE, LEVELS, MODE_NAMES, PASS_PERCENT } from '../config'
import { BADGES } from '../game/badges'
import { liveStreak } from '../game/daily'
import { breakdown } from '../game/scoring'
import type { RoundKind, Save } from '../game/storage'
import type { Level, RoundResult } from '../game/types'
import { Link } from '../lib/route'

interface Props {
  result: RoundResult
  kind: RoundKind
  save: Save
  isBest?: boolean
  newBadges?: string[]
  target?: number
  onAgain?: () => void
}

export function Results({ result, kind, save, isBest, newBadges = [], target, onAgain }: Props) {
  const { mode, answers, percent, iqStyle, points } = result
  const passed = percent >= PASS_PERCENT
  const won = target !== undefined && points > target
  const nextLevel: Level | undefined = kind === 'level' && passed ? LEVELS[LEVELS.indexOf(mode as Level) + 1] : undefined
  const streak = liveStreak(save.daily)
  const [low, high] = IQ_RANGE[mode]
  const rows = breakdown(answers)
  const names = (strong: boolean) =>
    rows.filter((r) => r.strong === strong).map((r) => CATEGORY_NAMES[r.category]).join(', ')
  const againLabel = kind === 'challenge' ? 'Try again' : 'Play again'
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  const title =
    target !== undefined
      ? won
        ? `You beat ${target.toLocaleString()}!`
        : points === target
          ? `A tie at ${target.toLocaleString()}!`
          : `So close! ${target.toLocaleString()} still stands.`
      : kind === 'daily'
        ? 'Daily challenge done!'
        : passed
          ? `${MODE_NAMES[mode]} level complete!`
          : `Good try! ${PASS_PERCENT}% completes ${MODE_NAMES[mode]}.`

  return (
    <div className="results">
      {(target === undefined ? passed : won) && <Confetti />}
      <Mascot size={110} mood={passed || won ? 'happy' : 'idle'} />
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      {kind === 'daily' && <p>Streak: {streak} {streak === 1 ? 'day' : 'days'}. New questions tomorrow.</p>}

      <section className="card dial">
        <svg viewBox="0 0 200 112" aria-hidden="true">
          <path className="track" d="M16 100a84 84 0 0 1 168 0" />
          <path className="fill" d="M16 100a84 84 0 0 1 168 0" pathLength={100} strokeDasharray={`${((iqStyle - low) / (high - low)) * 100} 200`} />
        </svg>
        <p><strong>{iqStyle}</strong> IQ-style score</p>
        <small>{MODE_NAMES[mode]} scores run from {low} to {high}</small>
      </section>
      <p className="fine">For entertainment only. This is not a clinical IQ measurement.</p>

      {newBadges.length > 0 && (
        <section className="card">
          <h2>{newBadges.length === 1 ? 'New badge' : 'New badges'}</h2>
          <ul className="badges">
            {BADGES.filter((b) => newBadges.includes(b.id)).map(({ id, name, how, icon }) => (
              <li key={id} className="earned">
                <span className="medal" aria-hidden="true"><ShapeTile shape={icon} /></span>
                <strong>{name}</strong>
                <small>{how}</small>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="actions">
        {nextLevel && <Link href={`/play/${nextLevel}`} className="primary">Play {MODE_NAMES[nextLevel]}</Link>}
        {onAgain && (
          <button className={nextLevel ? 'second' : 'primary'} onClick={onAgain} aria-label={againLabel} title={againLabel}>
            <Icon name="again" />
          </button>
        )}
      </div>

      <dl className="card stats">
        <div><dt>Points</dt><dd>{points.toLocaleString()}</dd>{isBest && <b className="streak">New best</b>}</div>
        <div><dt>Correct</dt><dd>{answers.filter((a) => a.outcome === 'correct').length} of {answers.length}</dd></div>
      </dl>

      <section className="card">
        <h2>By category</h2>
        {rows.map((r) => (
          <div key={r.category} className="row">
            <span>{CATEGORY_NAMES[r.category]}</span>
            <span>{r.correct} of {r.seen}</span>
            <div className="bar"><div style={{ transform: `scaleX(${r.correct / r.seen})` }} /></div>
          </div>
        ))}
        {names(true) && <p><b>Strengths:</b> {names(true)}</p>}
        {names(false) && <p><b>Practise next:</b> {names(false)}</p>}
      </section>

      <Share result={result} />
      <Link href="/" className="round" aria-label="Home" title="Home"><Icon name="home" /></Link>
    </div>
  )
}
