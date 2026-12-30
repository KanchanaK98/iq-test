import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { LEVELS, MODE_NAMES, PASS_PERCENT, ROUND_LENGTH, TIME_LIMIT_MS } from '../config'
import { BADGES } from '../game/badges'
import { dateKey, liveStreak } from '../game/daily'
import { type Save, isUnlocked } from '../game/storage'
import { Picture } from '../kids/KidPicture'
import { Link } from '../lib/route'

export function Home({ save }: { save: Save }) {
  const dailyDone = save.daily.lastDate >= dateKey()
  const streak = liveStreak(save.daily)
  return (
    <div className="home">
      <section className="hero">
        <Mascot size={130} />
        <h1>How sharp is your noggin?</h1>
        <p>Solve puzzles, beat the clock and get a playful IQ-style score.</p>
      </section>

      <Link href="/kids" className="level open kids-card">
        <Picture pic="rocket" />
        <span>
          <strong>Kids</strong>
          <small>Ages 3 to 5. Spoken questions, no timer.</small>
        </span>
        <span className="go"><Icon name="play" /><span className="sr">Play</span></span>
      </Link>

      {LEVELS.map((level, i) => {
        const best = save.best[level]
        if (!isUnlocked(save, level))
          return (
            <div key={level} className="level">
              <span>
                <strong>{MODE_NAMES[level]}</strong>
                <small>Get {PASS_PERCENT}% on {MODE_NAMES[LEVELS[i - 1]]} to open this level</small>
              </span>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" role="img" aria-label="Locked">
                <path d="M12 2a5 5 0 0 0-5 5v3H5v12h14V10h-2V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3z" />
              </svg>
            </div>
          )
        return (
          <Link key={level} href={`/play/${level}`} className="level open">
            <span>
              <strong>{MODE_NAMES[level]}</strong>
              <small>{ROUND_LENGTH} questions, {TIME_LIMIT_MS[level] / 1000}s each</small>
              {best && <small>Best: {best.points.toLocaleString()} points, {best.percent}% correct</small>}
            </span>
            <span className="go"><Icon name="play" /><span className="sr">{best ? 'Play again' : 'Play'}</span></span>
          </Link>
        )
      })}

      <Link href="/daily" className="level open daily">
        <span>
          <strong>{MODE_NAMES.daily}</strong>
          <small>{dailyDone ? 'Done for today. New questions tomorrow.' : 'The same questions for everyone today'}</small>
          {streak > 0 && <small>Streak: {streak} {streak === 1 ? 'day' : 'days'}</small>}
        </span>
        <span className="go">{dailyDone ? 'See result' : <><Icon name="play" /><span className="sr">Play</span></>}</span>
      </Link>

      <Link href="/badges" className="round center" aria-label={`Badges and stats, ${save.badges.length} of ${BADGES.length} badges`} title="Badges and stats">
        <Icon name="medal" /> {save.badges.length} / {BADGES.length}
      </Link>
      <p className="fine">
        For fun only. This is not a clinical IQ test.
        <br />
        Developed by Kanchana Kariyawasam{' '}
        <span className="author">
          <a href="https://kanchana-kariyawasam.netlify.app/" target="_blank" rel="noopener" aria-label="Portfolio of Kanchana Kariyawasam (opens a new tab)" title="Portfolio">
            <Icon name="portfolio" size={16} />
          </a>
          <a href="https://www.linkedin.com/in/kanchana-kariyawasam/" target="_blank" rel="noopener" aria-label="Kanchana Kariyawasam on LinkedIn (opens a new tab)" title="LinkedIn">
            <Icon name="linkedin" size={16} />
          </a>
        </span>
      </p>
    </div>
  )
}
