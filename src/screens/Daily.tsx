import { useState } from 'react'
import type { Update } from '../App'
import { dateKey } from '../game/daily'
import type { Save } from '../game/storage'
import { Play } from './Play'
import { Results } from './Results'

export function Daily({ save, update, target }: { save: Save; update: Update; target?: number }) {
  // Fixed when the screen opens, so a round played over midnight counts for the day it started.
  const [date] = useState(() => dateKey())
  const [finished] = useState(() => (save.daily.lastDate >= date ? save.daily.lastResult : undefined))
  if (finished) return <Results result={finished} kind="daily" save={save} />
  return <Play mode="daily" kind="daily" seed={date} target={target} save={save} update={update} />
}
