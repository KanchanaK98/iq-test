import { LEVELS, PASS_PERCENT } from '../config'
import { BADGES } from './badges'
import { type Daily, finishDaily } from './daily'
import { type KidLevel, type KidSkill, START_SKILL } from '../kids/games'
import type { Category, Level, RoundResult } from './types'

// index.html reads this key too, to set the theme before the first paint.
const KEY = 'noggin-quest'
const MAX_RECENT = 200

export interface Save {
  version: 1
  best: Partial<Record<Level, { points: number; percent: number; iqStyle: number }>>
  daily: Daily
  categoryTotals: Partial<Record<Category, { correct: number; seen: number }>>
  badges: string[]
  /** Pictures won in the kids area. */
  stickers: string[]
  kidSkill: Record<KidLevel, KidSkill>
  recentIds: string[]
  muted: boolean
  theme: 'system' | 'light' | 'dark'
}

export const EMPTY: Save = {
  version: 1,
  best: {},
  daily: { lastDate: '', streak: 0, bestStreak: 0 },
  categoryTotals: {},
  badges: [],
  stickers: [],
  kidSkill: START_SKILL,
  recentIds: [],
  muted: false,
  theme: 'system',
}

/** Keeps the game working for this visit when the browser blocks storage. */
let memory: Save = EMPTY

export function load(): Save {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return raw?.version === 1 ? { ...EMPTY, ...raw } : memory
  } catch {
    return memory
  }
}

export function store(save: Save) {
  memory = save
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch {
    // Storage is full or blocked: `memory` still holds the progress.
  }
}

export function isUnlocked(save: Save, level: Level): boolean {
  const before = LEVELS[LEVELS.indexOf(level) - 1]
  return !before || (save.best[before]?.percent ?? 0) >= PASS_PERCENT
}

export type RoundKind = 'level' | 'daily' | 'challenge'

function better(save: Save, { mode, points, percent, iqStyle }: RoundResult): Save['best'] {
  if (mode === 'daily') return save.best
  const old = save.best[mode]
  return {
    ...save.best,
    [mode]: {
      points: Math.max(points, old?.points ?? 0),
      percent: Math.max(percent, old?.percent ?? 0),
      iqStyle: Math.max(iqStyle, old?.iqStyle ?? 0),
    },
  }
}

/** A challenge can be replayed with known answers, so it never sets a best score or opens a level. */
export function recordRound(save: Save, result: RoundResult, questionIds: string[], kind: RoundKind, target?: number): Save {
  const categoryTotals = { ...save.categoryTotals }
  for (const { category, outcome } of result.answers) {
    const { correct, seen } = categoryTotals[category] ?? { correct: 0, seen: 0 }
    categoryTotals[category] = { correct: correct + (outcome === 'correct' ? 1 : 0), seen: seen + 1 }
  }
  const next: Save = {
    ...save,
    categoryTotals,
    best: kind === 'level' ? better(save, result) : save.best,
    daily: kind === 'daily' ? finishDaily(save.daily, result) : save.daily,
    recentIds: [...questionIds, ...save.recentIds].slice(0, MAX_RECENT),
  }
  const fresh = BADGES.filter((b) => !save.badges.includes(b.id) && b.earned(next, result, target))
  return { ...next, badges: [...save.badges, ...fresh.map((b) => b.id)] }
}
