import { describe, expect, it } from 'vitest'
import { LEVELS } from '../src/config'
import { RELATIONS } from '../src/game/content/analogies'
import { HARD_THEMES, THEMES } from '../src/game/content/words'
import { CATEGORIES, GENERATORS } from '../src/game/generators'
import { rngFrom } from '../src/game/rng'
import type { Category, Cell, Level, Question, Shape, Visual } from '../src/game/types'

const SEEDS = 2000
const make = (category: Category, level: Level, seed: number) => GENERATORS[category](rngFrom(`test-${seed}`), level)

const texts = (q: Question) => q.options.map((o) => (o.kind === 'text' ? o.text : ''))
const linesOf = (q: Question) => (q.visual?.kind === 'lines' ? q.visual.lines : [])
const where = <T>(items: T[], ok: (item: T, i: number) => boolean) => items.flatMap((item, i) => (ok(item, i) ? [i] : []))
const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth']

/** All turned versions of a figure, written independently from src/game/blocks.ts. */
function turnedKeys(cells: Cell[]): string[] {
  const draw = (cs: number[][]) => {
    const minX = Math.min(...cs.map((c) => c[0]))
    const minY = Math.min(...cs.map((c) => c[1]))
    return cs.map(([x, y]) => `${x - minX}:${y - minY}`).sort().join(' ')
  }
  return [draw(cells), draw(cells.map(([x, y]) => [y, -x])), draw(cells.map(([x, y]) => [-x, -y])), draw(cells.map(([x, y]) => [-y, x]))]
}
const figureId = (v: Visual) => (v.kind === 'blocks' ? turnedKeys(v.cells).sort()[0] : '')

function solveMatrix(q: Question) {
  if (q.visual?.kind !== 'matrix') throw new Error('not a matrix')
  const cells = q.visual.cells
  const lines = (at: (line: number, i: number) => number) => [0, 1, 2].map((l) => [0, 1, 2].map((i) => at(l, i)))
  const rows = lines((l, i) => l * 3 + i)
  const cols = lines((l, i) => i * 3 + l)
  const fits = (attr: keyof Shape, value: unknown) => {
    const v = cells.map((c) => (c ? c[attr] : value))
    const sizes = (ls: number[][], n: number) => ls.every((l) => new Set(l.map((i) => v[i])).size === n)
    return sizes(rows, 1) || sizes(cols, 1) || (sizes(rows, 3) && sizes(cols, 3) && new Set(v).size === 3)
  }
  return where(q.options, (o) => o.kind === 'shape' && (['form', 'fill', 'count'] as const).every((a) => fits(a, o.shape[a])))
}

function solveSequence(q: Question) {
  if (q.visual?.kind !== 'sequence') throw new Error('not a sequence')
  const t = q.visual.terms
  const n = t.length
  const last = t[n - 1]
  const diff = (ns: number[]) => ns.slice(1).map((x, i) => x - ns[i])
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-9
  const same = (ns: number[]) => ns.every((x) => near(x, ns[0]))
  const alternating = (ns: number[]) => ns.every((x, i) => near(x, ns[i % 2]))
  const d = diff(t)
  const dd = diff(d)
  const next: number[] = []
  if (same(dd)) next.push(last + d[n - 2] + dd[0]) // steady jumps, or jumps that grow steadily
  if (alternating(d)) next.push(last + d[(n - 1) % 2]) // two jumps taking turns
  if (same(d.slice(1).map((x, i) => x / d[i]))) next.push(last + d[n - 2] ** 2 / d[n - 3]) // ×p then +q
  const sums = t.slice(2).map((x, i) => x - t[i] - t[i + 1])
  if (same(sums)) next.push(last + t[n - 2] + sums[0]) // sum of the last two, plus a constant
  if (d.slice(2).every((x, i) => x === d[i] + d[i + 1])) next.push(last + d[n - 2] + d[n - 3]) // jumps add up
  const ddd = diff(dd)
  if (ddd.length > 1 && same(ddd)) next.push(last + d[n - 2] + dd[n - 3] + ddd[0]) // cubic
  // × and + taking turns, starting with either
  for (const first of [0, 1]) {
    const times = where(d, (_, i) => i % 2 === first).map((i) => t[i + 1] / t[i])
    const plus = where(d, (_, i) => i % 2 !== first).map((i) => d[i])
    if (same(times) && same(plus)) next.push((n - 1) % 2 === first ? last * times[0] : last + plus[0])
  }
  // two steady sequences taking turns
  const [mine, other] = [(n % 2) as 0 | 1, 1 - (n % 2)].map((p) => t.filter((_, i) => i % 2 === p))
  if (same(diff(mine)) && same(diff(other))) next.push(mine[mine.length - 1] + mine[1] - mine[0])
  return where(texts(q), (o) => next.some((x) => near(x, Number(o))))
}

const orders = <T>(items: T[]): T[][] =>
  items.length < 2 ? [items] : items.flatMap((x, i) => orders([...items.slice(0, i), ...items.slice(i + 1)]).map((o) => [x, ...o]))

/** Every option that is true in every world where the clues are true. */
function solveLogic(q: Question) {
  const lines = linesOf(q)
  if (lines[0].startsWith('Only one of them')) {
    const truths = lines[0].includes('truth') ? 1 : 3
    const claims = lines.slice(1).map((l) => /^(\w+): “It was (not )?(\w+)\.”$/.exec(l)!)
    return where(texts(q), (culprit) => claims.filter(([, who, not, about]) => ((about === 'me' ? who : about) === culprit) === !not).length === truths)
  }

  const comparisons = lines.map((l) => /^(\w+) is (\w+) than (\w+)\.$/.exec(l))
  if (comparisons.every((c) => c)) {
    const pairs = comparisons.map((c) => (['taller', 'older', 'faster'].includes(c![2]) ? [c![1], c![3]] : [c![3], c![1]]))
    const people = [...new Set(pairs.flat())]
    const [, place, word] = /^Who is the (?:(\w+) )?(\w+)\?$/.exec(q.prompt)!
    const at = place ? ORDINAL.indexOf(place) : ['tallest', 'oldest', 'fastest'].includes(word) ? 0 : people.length - 1
    const worlds = orders(people).filter((o) => pairs.every(([hi, lo]) => o.indexOf(hi) < o.indexOf(lo)))
    expect(worlds.length).toBeGreaterThan(0)
    return where(texts(q), (name) => worlds.every((o) => o[at] === name))
  }

  const parse = (s: string) => /^(All|No|Some) (\w+) are (not )?(\w+)\.?$/.exec(s)!.slice(1)
  const names = [...new Set([...lines, ...texts(q)].flatMap((s) => [parse(s)[1], parse(s)[3]]))]
  // A kind of thing is a set of groups it belongs to. A world says which kinds exist.
  const kinds = Array.from({ length: 2 ** names.length }, (_, k) => k)
  const holds = (s: string, world: number[]) => {
    const [quantity, a, not, b] = parse(s)
    const inside = (k: number, name: string) => (k >> names.indexOf(name)) % 2 === 1
    const as = world.filter((k) => inside(k, a))
    if (quantity === 'All') return as.every((k) => inside(k, b))
    if (quantity === 'No') return !as.some((k) => inside(k, b))
    return as.some((k) => inside(k, b) === !not)
  }
  // A world with up to 4 kinds is enough: one kind per "some", and one to break the option.
  const worlds: number[][] = [[]]
  for (const k of kinds) for (const w of [...worlds]) if (w.length < 4) worlds.push([...w, k])
  const valid = worlds.filter((w) => lines.every((l) => holds(l, w)))
  // Some people read "all blims" as "there are blims". The answer must be the same for both readings.
  const nobodyMissing = valid.filter((w) => names.every((_, i) => w.some((k) => (k >> i) % 2 === 1)))
  const strict = where(texts(q), (o) => valid.every((w) => holds(o, w)))
  expect(where(texts(q), (o) => nobodyMissing.every((w) => holds(o, w)))).toEqual(strict)
  return strict
}
const logicCache = new Map<string, number[]>()

function solveMemory(q: Question) {
  if (q.visual?.kind !== 'memory') throw new Error('not memory')
  const frames = q.visual.frames.map((f) => JSON.stringify(f))
  expect(new Set(frames).size).toBe(frames.length)
  const options = q.options.map((o) => JSON.stringify(o))
  if (q.prompt.includes('NOT')) return where(options, (o) => !frames.includes(o))
  if (q.prompt.includes('pattern')) return where(options, (o) => o === frames[0])
  const at = ORDINAL.findIndex((word) => q.prompt.endsWith(`${word}?`))
  return where(options, (o) => o === frames[at])
}

function solveOdd(q: Question) {
  const kind = q.options[0].kind
  const found = new Set<number>()
  if (kind === 'blocks') {
    const ids = q.options.map(figureId)
    if (new Set(ids).size === 2) for (const id of ids) if (where(ids, (x) => x === id).length === 1) found.add(ids.indexOf(id))
  } else if (kind === 'shape') {
    for (const attr of ['form', 'fill', 'count'] as const) {
      const vs = q.options.map((o) => (o.kind === 'shape' ? o.shape[attr] : ''))
      const three = vs.find((v) => vs.filter((w) => w === v).length === 3)
      if (three !== undefined) found.add(vs.findIndex((v) => v !== three))
    }
  } else if (/^\d+$/.test(texts(q)[0])) {
    const ns = texts(q).map(Number)
    const divisors = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((k) => n % k === 0).length
    const striking: ((n: number) => boolean)[] = [
      ...[2, 5, 10].map((k) => (n: number) => n % k === 0),
      (n) => divisors(n) === 2,
      (n) => divisors(n) % 2 === 1,
      (n) => String(n).length === 3,
    ]
    const shared = [
      ...striking,
      ...[3, 4, 6, 7, 8, 9, 11, 12].map((k) => (n: number) => n % k === 0),
      ...[...'0123456789'].flatMap((c) => [(n: number) => String(n).endsWith(c), (n: number) => String(n).slice(0, -1) === c]),
    ]
    // The odd number is the only one with a striking trait, or the only one without a trait the rest share.
    for (const has of striking) if (where(ns, has).length === 1) found.add(ns.findIndex(has))
    for (const has of shared) if (where(ns, has).length === 3) found.add(ns.findIndex((n) => !has(n)))
  } else {
    const groups = [...THEMES, ...HARD_THEMES].flatMap((t) => Object.values(t))
    for (const g of groups) if (texts(q).filter((w) => g.includes(w)).length === 3) found.add(texts(q).findIndex((w) => !g.includes(w)))
  }
  return [...found]
}

function solveAnalogy(q: Question) {
  const [a1, b1] = linesOf(q)[0].split(' is to ')
  const a2 = /^as (.+) is to …$/.exec(linesOf(q)[1])![1]
  const linked = Object.values(RELATIONS).flat().filter((r) => r.pairs.some(([a, b]) => a === a1 && b === b1))
  return where(texts(q), (o) => linked.some((r) => r.pairs.some(([a, b]) => a === a2 && b === o)))
}

/**
 * Independent solvers. Each uses only what the player sees (word questions also use the word lists)
 * and returns every option that can be justified. A fair question leaves exactly one.
 */
const SOLVERS: Record<Category, (q: Question) => number[]> = {
  matrix: solveMatrix,
  sequence: solveSequence,
  logic: (q) => {
    // Made-up group names do not change the logic, so each form is solved once per option order.
    const names: string[] = []
    const shape = JSON.stringify([q.prompt, linesOf(q), texts(q)]).replace(/\b(?:[a-z]+s)\b/g, (w) => {
      if (!names.includes(w)) names.push(w)
      return `#${names.indexOf(w)}`
    })
    if (!logicCache.has(shape)) logicCache.set(shape, solveLogic(q))
    return logicCache.get(shape)!
  },
  rotation: (q) => where(q.options, (o) => figureId(o) === figureId(q.visual!)),
  memory: solveMemory,
  oddOneOut: solveOdd,
  analogy: solveAnalogy,
}

describe.each(LEVELS.flatMap((level) => CATEGORIES.map((category) => ({ level, category }))))('$level $category', ({ level, category }) => {
  const questions = Array.from({ length: SEEDS }, (_, i) => make(category, level, i))

  it('has exactly one option that fits, and it is the marked answer', () => {
    for (const q of questions) expect(SOLVERS[category](q), JSON.stringify(q)).toEqual([q.answer])
  })

  it('has four different options', () => {
    for (const q of questions) expect(new Set(q.options.map((o) => JSON.stringify(o))).size, JSON.stringify(q)).toBe(4)
  })

  it('gives the same question for the same seed', () => {
    for (let i = 0; i < 50; i++) expect(make(category, level, i)).toEqual(questions[i])
  })

  it('spreads the answer evenly over the positions', () => {
    for (const position of [0, 1, 2, 3]) {
      const share = questions.filter((q) => q.answer === position).length / SEEDS
      expect(share).toBeGreaterThan(0.2)
      expect(share).toBeLessThan(0.3)
    }
  })

  it('has enough variety that repeats are rare', () => {
    expect(new Set(questions.map((q) => q.id)).size).toBeGreaterThan(300)
  })
})

it('sequences use whole numbers from 1 to 999, which fit the tiles', () => {
  for (const level of LEVELS)
    for (let i = 0; i < SEEDS; i++) {
      const q = make('sequence', level, i)
      const all = [...texts(q), ...(q.visual?.kind === 'sequence' ? q.visual.terms.map(String) : [])]
      for (const n of all) expect(n, JSON.stringify(q)).toMatch(/^[1-9]\d{0,2}$/)
    }
})

describe('word lists', () => {
  it('has no word in two groups, and at least five words per group', () => {
    const groups = [...THEMES, ...HARD_THEMES].flatMap((t) => Object.values(t))
    const all = groups.flat().map((w) => w.toLowerCase())
    expect(all.filter((w, i) => all.indexOf(w) !== i)).toEqual([])
    for (const g of groups) expect(g.length).toBeGreaterThanOrEqual(5)
  })

  it('never reuses a word on one side of a relation, and no lure is a right answer', () => {
    for (const { link, pairs } of Object.values(RELATIONS).flat()) {
      for (const side of [0, 1]) expect(new Set(pairs.map((p) => p[side])).size, link).toBe(pairs.length)
      for (const [, b, lure] of pairs) expect(lure).not.toBe(b)
    }
  })
})
