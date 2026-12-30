import { PASS_PERCENT, TIME_LIMIT_MS } from '../config'
import { CATEGORIES } from './generators'
import { currentStreak } from './scoring'
import type { Save } from './storage'
import type { RoundResult, Shape } from './types'

export interface Badge {
  id: string
  name: string
  how: string
  icon: Shape
  /** `save` already includes this round. `target` is the score to beat in a friend's challenge. */
  earned: (save: Save, result: RoundResult, target?: number) => boolean
}

const passed = (mode: string) => (_: Save, r: RoundResult) => r.mode === mode && r.percent >= PASS_PERCENT
const right = (r: RoundResult) => r.answers.filter((a) => a.outcome === 'correct')

export const BADGES: Badge[] = [
  { id: 'first', name: 'First Spark', how: 'Finish a round', icon: { form: 'circle', fill: 'empty', count: 1 }, earned: () => true },
  { id: 'easy', name: 'Warmed Up', how: `Get ${PASS_PERCENT}% on an Easy round`, icon: { form: 'triangle', fill: 'solid', count: 1 }, earned: passed('easy') },
  { id: 'medium', name: 'Sharp Mind', how: `Get ${PASS_PERCENT}% on a Medium round`, icon: { form: 'triangle', fill: 'solid', count: 2 }, earned: passed('medium') },
  { id: 'hard', name: 'Mastermind', how: `Get ${PASS_PERCENT}% on a Hard round`, icon: { form: 'triangle', fill: 'solid', count: 3 }, earned: passed('hard') },
  { id: 'perfect', name: 'Flawless', how: 'Answer every question in a round correctly', icon: { form: 'star', fill: 'solid', count: 1 }, earned: (_, r) => r.percent === 100 },
  {
    id: 'roll',
    name: 'On a Roll',
    how: 'Get 8 right in a row',
    icon: { form: 'diamond', fill: 'empty', count: 3 },
    earned: (_, r) => r.answers.some((_, i) => currentStreak(r.answers.slice(0, i + 1)) >= 8),
  },
  {
    id: 'quick',
    name: 'Quick Thinker',
    how: 'Give 8 right answers in a round with over 75% of the time left',
    icon: { form: 'diamond', fill: 'solid', count: 1 },
    earned: (_, r) => right(r).filter((a) => a.msLeft > 0.75 * TIME_LIMIT_MS[a.level]).length >= 8,
  },
  {
    id: 'allround',
    name: 'All-Rounder',
    how: 'Get at least one right in every category in one round',
    icon: { form: 'hexagon', fill: 'empty', count: 1 },
    earned: (_, r) => new Set(right(r).map((a) => a.category)).size === CATEGORIES.length,
  },
  {
    id: 'hundred',
    name: 'Century',
    how: 'Get 100 right answers in total',
    icon: { form: 'hexagon', fill: 'solid', count: 3 },
    earned: (s) => Object.values(s.categoryTotals).reduce((sum, t) => sum + t.correct, 0) >= 100,
  },
  { id: 'rival', name: 'Rival', how: "Beat a friend's challenge score", icon: { form: 'square', fill: 'solid', count: 2 }, earned: (_, r, target) => target !== undefined && r.points > target },
  { id: 'daily3', name: 'Habit', how: 'Finish the daily challenge 3 days in a row', icon: { form: 'star', fill: 'empty', count: 2 }, earned: (s) => s.daily.streak >= 3 },
  { id: 'daily7', name: 'Full Week', how: 'Finish the daily challenge 7 days in a row', icon: { form: 'star', fill: 'solid', count: 3 }, earned: (s) => s.daily.streak >= 7 },
]
