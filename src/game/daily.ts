import type { RoundResult } from './types'

export interface Daily {
  /** Date of the last finished daily challenge, as YYYY-MM-DD, or '' when there is none. */
  lastDate: string
  streak: number
  bestStreak: number
  lastResult?: RoundResult
}

/** The player's own calendar date. It is also the seed, so equal dates give equal questions. */
export const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function dayBefore(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return dateKey(new Date(y, m - 1, d - 1))
}

/** Only the first finished attempt of a day counts. */
export function finishDaily(daily: Daily, result: RoundResult): Daily {
  const date = result.seed
  if (date <= daily.lastDate) return daily
  const streak = daily.lastDate === dayBefore(date) ? daily.streak + 1 : 1
  return { lastDate: date, streak, bestStreak: Math.max(streak, daily.bestStreak), lastResult: result }
}

/** The streak to show: it is over once a whole day was missed. */
export const liveStreak = (daily: Daily, today = dateKey()) => (daily.lastDate >= dayBefore(today) ? daily.streak : 0)
