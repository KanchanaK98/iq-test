import { describe, expect, it } from 'vitest'
import { LEVELS, TIME_LIMIT_MS } from '../src/config'
import { buildRound, initRound, newRound, roundReducer, type RoundAction, type RoundState } from '../src/game/round'

const LIMIT = TIME_LIMIT_MS.easy
const run = (...actions: RoundAction[]): RoundState =>
  actions.reduce(roundReducer, initRound(buildRound(SEED, 'easy')))
const start: RoundAction = { type: 'start', now: 0 }
/** A seed whose round opens with a normal question, and one that opens with a memory question. */
const seedWhere = (memory: boolean) => {
  for (let i = 0; ; i++) if ((buildRound(`seed${i}`, 'easy')[0].category === 'memory') === memory) return `seed${i}`
}
const SEED = seedWhere(false)
const right = buildRound(SEED, 'easy')[0].answer
const wrong = (right + 1) % 4

describe('buildRound', () => {
  it('is repeatable, has 15 different questions and mixes the categories', () => {
    for (let i = 0; i < 300; i++) {
      const round = buildRound(`s${i}`, 'easy')
      expect(new Set(round.map((q) => q.id)).size).toBe(15)
      expect(new Set(round.map((q) => q.category)).size).toBe(7)
    }
    expect(buildRound('a', 'easy')).toEqual(buildRound('a', 'easy'))
    expect(buildRound('a', 'easy')).not.toEqual(buildRound('b', 'easy'))
  })

  it('gives the daily challenge 5 questions of each level, the same for everyone on a date', () => {
    const daily = buildRound('2027-01-05', 'daily')
    expect(daily.map((q) => q.level)).toEqual(LEVELS.flatMap((l) => Array(5).fill(l)))
    expect(buildRound('2027-01-05', 'daily')).toEqual(daily)
    expect(buildRound('2027-01-06', 'daily')).not.toEqual(daily)
  })

  it('newRound rarely repeats recent questions over 10 rounds', () => {
    let recent: string[] = []
    let repeats = 0
    for (let i = 0; i < 10; i++) {
      const round = newRound('easy', recent)
      repeats += round.repeats
      recent = [...round.questions.map((q) => q.id), ...recent].slice(0, 200)
    }
    expect(repeats).toBeLessThanOrEqual(3)
  })
})

describe('roundReducer', () => {
  it('scores a right answer once, even on a double tap', () => {
    const tap: RoundAction = { type: 'answer', choice: right, now: LIMIT / 2 }
    const state = run(start, tap, tap)
    expect(state.answers).toHaveLength(1)
    expect(state.answers[0]).toMatchObject({ outcome: 'correct', points: 125 })
  })

  it('gives nothing for a wrong answer', () => {
    expect(run(start, { type: 'answer', choice: wrong, now: 1 }).answers[0]).toMatchObject({ outcome: 'wrong', points: 0 })
  })

  it('ignores answers before the start and options that do not exist', () => {
    expect(run({ type: 'answer', choice: right, now: 0 }).answers).toEqual([])
    expect(run(start, { type: 'answer', choice: 5, now: 1 }).answers).toEqual([])
  })

  it('times out only after the deadline, and extra time moves it', () => {
    const late: RoundAction = { type: 'timeout', now: LIMIT }
    expect(run(start, { type: 'timeout', now: LIMIT - 1 }).phase).toBe('question')
    expect(run(start, late).answers[0].outcome).toBe('timeout')
    expect(run(start, { type: 'lifeline', name: 'time', now: 5 }, late).phase).toBe('question')
  })

  it('50/50 hides two wrong options, blocks them, and works once per round', () => {
    const fifty: RoundAction = { type: 'lifeline', name: 'fifty', now: 1 }
    const state = run(start, fifty)
    expect(state.hidden).toHaveLength(2)
    expect(state.hidden).not.toContain(right)
    expect(roundReducer(state, { type: 'answer', choice: state.hidden[0], now: 2 }).answers).toEqual([])
    expect(run(start, fifty, { type: 'answer', choice: right, now: 2 }, { type: 'next', now: 3 }, fifty).hidden).toEqual([])
  })

  it('starts the timer of a memory question only after its animation', () => {
    const watching = roundReducer(initRound(buildRound(seedWhere(true), 'easy')), start)
    expect(watching.phase).toBe('watch')
    expect(roundReducer(watching, { type: 'answer', choice: 0, now: 5 })).toBe(watching)
    expect(roundReducer(watching, { type: 'timeout', now: LIMIT * 2 })).toBe(watching)
    expect(roundReducer(watching, { type: 'watched', now: 5000 })).toMatchObject({ phase: 'question', deadline: 5000 + LIMIT })
  })

  it('skip moves on without points', () => {
    const state = run(start, { type: 'lifeline', name: 'skip', now: 1 }, { type: 'next', now: 2 })
    expect(state).toMatchObject({ index: 1, deadline: 2 + LIMIT })
    expect(state.answers[0]).toMatchObject({ outcome: 'skipped', points: 0 })
  })
})
