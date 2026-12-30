import { afterEach, expect, it, vi } from 'vitest'
import { breakdown, currentStreak, pointsFor, summarize } from '../src/game/scoring'
import { challengePath, parseChallenge } from '../src/game/challenge'
import { dateKey, finishDaily, liveStreak } from '../src/game/daily'
import { EMPTY, isUnlocked, load, recordRound, store } from '../src/game/storage'
import type { Answer, Mode } from '../src/game/types'

const answers = (outcomes: string, msLeft = 0): Answer[] =>
  [...outcomes].map((o) => ({
    category: 'matrix',
    level: 'easy',
    outcome: o === 'c' ? 'correct' : o === 's' ? 'skipped' : 'wrong',
    msLeft,
    points: o === 'c' ? 100 : 0,
  }))

afterEach(() => vi.unstubAllGlobals())

it('keeps a streak through a skip and breaks it on a miss', () => {
  expect(currentStreak(answers('ccsc'))).toBe(3)
  expect(currentStreak(answers('ccwc'))).toBe(1)
  expect(currentStreak([])).toBe(0)
})

it('caps the speed and streak bonuses', () => {
  expect(pointsFor(0, 45_000, 1)).toBe(100)
  expect(pointsFor(60_000, 45_000, 99)).toBe(200)
})

it('needs 11 of 15 to reach 70%, and keeps the IQ-style score in range', () => {
  expect(summarize('easy', 's', answers('c'.repeat(10) + 'w'.repeat(5))).percent).toBeLessThan(70)
  expect(summarize('easy', 's', answers('c'.repeat(11) + 'w'.repeat(4))).percent).toBeGreaterThanOrEqual(70)
  expect(summarize('easy', 's', answers('w'.repeat(15))).iqStyle).toBe(75)
  expect(summarize('easy', 's', answers('c'.repeat(15), 60_000)).iqStyle).toBe(110)
})

it('lists the best category first and marks strong ones', () => {
  const mixed = [...answers('cw'), ...answers('ccc').map((a) => ({ ...a, category: 'sequence' as const }))]
  expect(breakdown(mixed)).toEqual([
    { category: 'sequence', correct: 3, seen: 3, strong: true },
    { category: 'matrix', correct: 1, seen: 2, strong: false },
  ])
})

it('keeps the best score, adds up totals and limits the recent list', () => {
  const good = recordRound(EMPTY, summarize('easy', 's', answers('ccw')), Array.from({ length: 150 }, (_, i) => `a${i}`), 'level')
  const after = recordRound(good, summarize('easy', 's', answers('www')), Array.from({ length: 150 }, (_, i) => `b${i}`), 'level')
  expect(after.best).toEqual(good.best)
  expect(after.categoryTotals.matrix).toEqual({ correct: 2, seen: 6 })
  expect(after.recentIds).toHaveLength(200)
  expect(after.recentIds[0]).toBe('b0')
})

it('loads what it stored, and survives damaged or blocked storage', () => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
  })
  expect(load()).toEqual(EMPTY)
  const dark = { ...EMPTY, theme: 'dark' as const }
  store(dark)
  expect(load()).toEqual(dark)
  data.set('noggin-quest', '{broken')
  expect(load()).toEqual(dark)
  vi.stubGlobal('localStorage', undefined)
  store({ ...dark, theme: 'light' })
  expect(load().theme).toBe('light')
})

const round = (mode: Mode, seed: string, outcomes: string) => summarize(mode, seed, answers(outcomes))
const PASS = 'c'.repeat(11) + 'w'.repeat(4)
const FAIL = 'c'.repeat(10) + 'w'.repeat(5)

it('opens Medium and Hard in turn, and never through a challenge', () => {
  expect([isUnlocked(EMPTY, 'easy'), isUnlocked(EMPTY, 'medium'), isUnlocked(EMPTY, 'hard')]).toEqual([true, false, false])
  expect(isUnlocked(recordRound(EMPTY, round('easy', 's', FAIL), [], 'level'), 'medium')).toBe(false)
  expect(isUnlocked(recordRound(EMPTY, round('easy', 's', PASS), [], 'challenge'), 'medium')).toBe(false)
  const one = recordRound(EMPTY, round('easy', 's', PASS), [], 'level')
  expect([isUnlocked(one, 'medium'), isUnlocked(one, 'hard')]).toEqual([true, false])
  expect(isUnlocked(recordRound(one, round('medium', 's', PASS), [], 'level'), 'hard')).toBe(true)
})

it('counts daily streaks over month ends, once per day, and restarts after a gap', () => {
  const play = (daily: typeof EMPTY.daily, date: string) => finishDaily(daily, round('daily', date, PASS))
  let daily = play(play(EMPTY.daily, '2027-02-28'), '2027-03-01')
  expect(daily).toMatchObject({ streak: 2, bestStreak: 2 })
  expect(play(daily, '2027-03-01')).toBe(daily)
  expect(liveStreak(daily, '2027-03-02')).toBe(2)
  expect(liveStreak(daily, '2027-03-03')).toBe(0)
  daily = play(daily, '2027-03-05')
  expect(daily).toMatchObject({ streak: 1, bestStreak: 2, lastDate: '2027-03-05' })
  expect(dateKey(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05')
})

it('gives each badge once, when it is earned', () => {
  const first = recordRound(EMPTY, round('easy', 's', FAIL), [], 'level')
  expect(first.badges).toEqual(['first', 'roll'])
  const second = recordRound(first, round('easy', 's', 'c'.repeat(15)), [], 'challenge', 1000)
  expect(second.badges).toEqual(['first', 'roll', 'easy', 'perfect', 'rival'])
  expect(recordRound(EMPTY, round('easy', 's', FAIL), [], 'challenge', 9999).badges).not.toContain('rival')
  const week = ['01', '02', '03', '04', '05', '06', '07'].reduce((s, d) => recordRound(s, round('daily', `2027-01-${d}`, 'w'.repeat(15)), [], 'daily'), EMPTY)
  expect(week.badges).toEqual(['first', 'daily3', 'daily7'])
})

it('reads back its own challenge links and rejects anything else', () => {
  const result = round('daily', '2027-01-05', PASS)
  expect(parseChallenge(challengePath(result))).toEqual({ mode: 'daily', seed: '2027-01-05', points: 1100 })
  for (const bad of ['/c/', '/c/easy_x', '/c/expert_abc_100', '/c/easy_<b>_100', '/c/easy_abc_-5', '/c/easy_abc_100/x', '/c/easy_abc_99999'])
    expect(parseChallenge(bad)).toBeNull()
})
