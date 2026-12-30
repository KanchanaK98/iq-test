import { describe, expect, it } from 'vitest'
import { rngFrom } from '../src/game/rng'
import { GAMES, GROUPS, KID_ROUND, type KidSkill, START_SKILL, TOP_STEP, type KidQuestion, type Pic, kidHint, kidRound, makeKidQuestion, nudge } from '../src/kids/games'

const SEEDS = 2000
const where = <T>(items: T[], ok: (item: T) => boolean) => items.flatMap((item, i) => (ok(item) ? [i] : []))

/** Finds every option that fits, using only what the child sees and hears. */
function solve(q: KidQuestion): number[] {
  const v = q.visual
  const pics = q.options.map((o) => ('pic' in o ? o.pic : null))
  if (v?.kind === 'pic') return where(pics, (p) => p === v.pic)
  if (v?.kind === 'group') return where(q.options, (o) => o.kind === 'number' && o.n === v.count)
  if (v?.kind === 'hide') return where(pics, (p) => p === v.pics[v.hidden] && !v.pics.some((other, i) => i !== v.hidden && other === p))
  if (v?.kind === 'row') {
    // Every short repeating unit that explains the whole row, and has started to repeat.
    const guesses = [1, 2, 3].filter((n) => n < v.pics.length && v.pics.every((p, i) => p === v.pics[i % n])).map((n) => v.pics[v.pics.length % n])
    return where(pics, (p) => guesses.includes(p as Pic))
  }
  if (q.say.includes('more')) {
    const counts = q.options.map((o) => (o.kind === 'group' ? o.count : 0))
    return where(counts, (n) => n === Math.max(...counts))
  }
  if (/biggest|smallest/.test(q.say)) {
    const sizes = q.options.map((o) => (o.kind === 'pic' ? o.size! : 0))
    return where(sizes, (s) => s === (q.say.includes('biggest') ? Math.max(...sizes) : Math.min(...sizes)))
  }
  if (q.say.includes('different')) return where(pics, (p) => pics.filter((x) => x === p).length === 1)
  const group = Object.values(GROUPS).find((g) => pics.filter((p) => (g as Pic[]).includes(p!)).length === 3)!
  return where(pics, (p) => !(group as Pic[]).includes(p!))
}

describe.each([0, 1, 2, 3, 4])('kids step %i', (step) => {
  it.each(Object.keys(GAMES))('%s has exactly one right picture', (game) => {
    const places = [0, 0, 0, 0]
    for (let i = 0; i < SEEDS; i++) {
      const q = makeKidQuestion(game, rngFrom(`kid-${i}`), step)
      expect(solve(q), JSON.stringify(q)).toEqual([q.answer])
      expect(q.options.length).toBe(game === 'more' ? 2 : game === 'odd' ? (step === 0 ? 3 : 4) : [2, 3, 3, 4, 4][step])
      expect(q.say + q.praise).not.toMatch(/undefined|iceCream/)
      if (game === 'more') {
        const [x, y] = q.options.map((o) => (o.kind === 'group' ? o.count : 0))
        expect(Math.abs(x - y)).toBeGreaterThanOrEqual(2)
      }
      places[q.answer]++
    }
    const share = SEEDS / makeKidQuestion(game, rngFrom('x'), step).options.length
    for (const n of places.filter(Boolean)) expect(n / share).toBeGreaterThan(0.8)
  })

  it.each(Object.keys(GAMES))('%s helps truthfully after every wrong tap', (game) => {
    for (let i = 0; i < 300; i++) {
      const q = makeKidQuestion(game, rngFrom(`hint-${i}`), step)
      q.options.forEach((_, tapped) => {
        if (tapped === q.answer) return
        const steps = kidHint(q, tapped)
        const spoken = steps.map((s) => s.say)
        const context = JSON.stringify({ q, tapped, steps })
        expect(spoken.join(' '), context).not.toMatch(/undefined|null|iceCream|NaN/)
        const v = q.visual
        if (game === 'hide') return expect(steps).toEqual([])
        expect(steps.length, context).toBeGreaterThan(0)
        for (const o of steps.flatMap((s) => s.options ?? [])) expect(q.options[o], context).toBeDefined()
        if (v?.kind === 'group') {
          expect(spoken.slice(1)).toEqual(Array.from({ length: v.count }, (_, k) => `${k + 1}`))
          expect(steps[steps.length - 1].pics).toHaveLength(v.count)
        }
        if (v?.kind === 'row') expect(steps.slice(1).map((s) => s.pics)).toEqual(v.pics.map((_, k) => [k]))
        if (game === 'size') {
          expect(steps[0].options, context).toContain(q.answer)
          expect(steps[0].options, context).not.toContain(tapped)
          expect(spoken[0].includes('bigger'), context).toBe(q.say.includes('biggest'))
        }
        if (game === 'odd' && step >= 3) expect([...steps[steps.length - 1].options!, q.answer].sort(), context).toEqual([0, 1, 2, 3])
      })
    }
  })

})

it('makes a round of six different games', () => {
  for (let i = 0; i < 200; i++) expect(new Set(kidRound(rngFrom(`r${i}`))).size).toBe(KID_ROUND)
})

describe('difficulty that adapts', () => {
  const after = (start: KidSkill, taps: string) => [...taps].reduce((s, t) => nudge(s, t === 'r'), start).step

  it('goes up after three right in a row, down after a miss, and stays inside the steps', () => {
    expect([after(START_SKILL.little, 'rr'), after(START_SKILL.little, 'rrr'), after(START_SKILL.little, 'rrwrr')]).toEqual([1, 2, 0])
    expect([after(START_SKILL.big, 'r'.repeat(50)), after(START_SKILL.big, 'w'.repeat(50))]).toEqual([TOP_STEP, 0])
  })

  it('settles where a child gets most questions right, for weak and strong players', () => {
    for (const chances of [[0.85, 0.7, 0.5, 0.4, 0.3], [0.95, 0.9, 0.75, 0.55, 0.4], [0.99, 0.95, 0.9, 0.85, 0.7]]) {
      const rng = rngFrom(chances.join())
      let skill = START_SKILL.little
      let right = 0
      for (let i = 0; i < 5000; i++) {
        const hit = rng() < chances[skill.step]
        right += hit ? 1 : 0
        skill = nudge(skill, hit)
      }
      expect(right / 5000, chances.join()).toBeGreaterThan(0.7)
      expect(right / 5000, chances.join()).toBeLessThan(0.85)
    }
  })
})
