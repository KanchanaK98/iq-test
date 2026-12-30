import { Icon } from '../components/Icon'
import { ShapeTile } from '../components/VisualView'
import { CATEGORY_NAMES } from '../config'
import { BADGES } from '../game/badges'
import { liveStreak } from '../game/daily'
import { CATEGORIES } from '../game/generators'
import type { Save } from '../game/storage'
import { Link } from '../lib/route'

export function Badges({ save }: { save: Save }) {
  const played = CATEGORIES.flatMap((category) => {
    const total = save.categoryTotals[category]
    return total ? [{ category, ...total }] : []
  })
  return (
    <div className="results">
      <h1>Badges and stats</h1>
      <dl className="card stats">
        <div><dt>Daily streak</dt><dd>{liveStreak(save.daily)}</dd></div>
        <div><dt>Longest streak</dt><dd>{save.daily.bestStreak}</dd></div>
      </dl>
      <section className="card">
        <h2>{save.badges.length} of {BADGES.length} badges</h2>
        <ul className="badges">
          {BADGES.map(({ id, name, how, icon }) => {
            const earned = save.badges.includes(id)
            return (
              <li key={id} className={earned ? 'earned' : ''}>
                <span className="medal" aria-hidden="true"><ShapeTile shape={icon} /></span>
                <strong>{name}</strong>
                <small>{how}</small>
                <span className="sr">{earned ? 'Earned' : 'Not earned yet'}</span>
              </li>
            )
          })}
        </ul>
      </section>
      <section className="card">
        <h2>Right answers so far</h2>
        {played.length === 0 && <p>Play a round to see your numbers here.</p>}
        {played.map(({ category, correct, seen }) => (
          <div key={category} className="row">
            <span>{CATEGORY_NAMES[category]}</span>
            <span>{correct} of {seen}</span>
            <div className="bar"><div style={{ transform: `scaleX(${correct / seen})` }} /></div>
          </div>
        ))}
      </section>
      <Link href="/" className="round" aria-label="Home" title="Home"><Icon name="home" /></Link>
    </div>
  )
}
