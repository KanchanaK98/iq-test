import type { Mode, RoundResult } from './types'

export interface Challenge {
  mode: Mode
  seed: string
  points: number
}

/** The path in a "Can you beat me?" link, such as /c/easy_k3j9x_1840. */
export const challengePath = ({ mode, seed, points }: RoundResult) => `/c/${mode}_${seed}_${points}`

/** Links come from other people, so anything unexpected gives null. */
export function parseChallenge(path: string): Challenge | null {
  const match = /^\/c\/(easy|medium|hard|daily)_([a-z0-9-]{1,16})_(\d{1,4})$/.exec(path)
  return match && { mode: match[1] as Mode, seed: match[2], points: Number(match[3]) }
}
