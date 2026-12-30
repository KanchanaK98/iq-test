import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { GAME_NAME, LEVELS, MODE_NAMES } from './config'
import { parseChallenge } from './game/challenge'
import { type Save, isUnlocked, load, store } from './game/storage'
import { usePath } from './lib/route'
import { KidsHome } from './kids/KidsHome'
import { KidsPlay, Stickers } from './kids/KidsPlay'
import { setMuted } from './lib/sound'
import { Badges } from './screens/Badges'
import { Challenge } from './screens/Challenge'
import { Daily } from './screens/Daily'
import { Home } from './screens/Home'
import { Play } from './screens/Play'

export type Update = (change: (save: Save) => Save) => Save

export function App() {
  const path = usePath()
  const [save, setSave] = useState(load)

  /** Reads storage again first, so a second tab does not lose its progress. */
  const update: Update = (change) => {
    const next = change(load())
    store(next)
    setSave(next)
    return next
  }

  useEffect(() => setMuted(save.muted), [save.muted])

  const level = LEVELS.find((l) => path === `/play/${l}` && isUnlocked(save, l))
  const challenge = parseChallenge(path)
  const kidLevel = (['little', 'big'] as const).find((l) => path === `/kids/${l}`)
  const shared = { save, update }

  // The key starts a fresh screen when the path changes.
  const [title, screen] = level
    ? [`${MODE_NAMES[level]} round`, <Play key={path} mode={level} kind="level" {...shared} />]
    : challenge
      ? [`Can you beat ${challenge.points.toLocaleString()}?`, <Challenge key={path} challenge={challenge} {...shared} />]
      : path === '/daily'
        ? ['Daily challenge', <Daily {...shared} />]
        : path === '/badges'
          ? ['Badges and stats', <Badges save={save} />]
          : kidLevel
            ? ['Kids', <KidsPlay key={path} level={kidLevel} {...shared} />]
            : path === '/kids/stickers'
              ? ['My sticker book', <Stickers save={save} />]
              : path === '/kids'
                ? ['Kids', <KidsHome save={save} />]
                : ['', <Home save={save} />]

  useEffect(() => {
    document.title = title ? `${title} | ${GAME_NAME}` : `${GAME_NAME}: quick brain challenges`
  }, [title])

  return (
    <>
      {/* One shared stripe pattern for every puzzle shape. */}
      <svg width="0" height="0" className="defs" aria-hidden="true">
        <pattern id="stripes" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="3" height="7" fill="var(--shape)" />
        </pattern>
      </svg>
      <Header
        playing={!!level || !!challenge || !!kidLevel || path === '/daily'}
        home={path.startsWith('/kids/') ? '/kids' : '/'}
        muted={save.muted}
        onMute={(muted) => update((s) => ({ ...s, muted }))}
        onTheme={(theme) => update((s) => ({ ...s, theme }))}
      />
      {path.startsWith('/kids') && <div className="sky" aria-hidden="true" />}
      <main>{screen}</main>
    </>
  )
}
