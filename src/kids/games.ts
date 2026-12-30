import { type Rng, int, pick, shuffle } from '../game/rng'
import type { ART } from './pictures'

/** 'little' is for ages 3 and 4, 'big' for age 5. */
export type KidLevel = 'little' | 'big'
export type Pic = keyof typeof ART

/** `step` is the difficulty from 0 to TOP_STEP. `run` counts right first taps in a row at this step. */
export interface KidSkill {
  step: number
  run: number
}
export const TOP_STEP = 4
export const START_SKILL: Record<KidLevel, KidSkill> = { little: { step: 1, run: 0 }, big: { step: 3, run: 0 } }

/** One step up after three right first taps in a row, one down after a miss. This settles near 3 right out of 4. */
export function nudge({ step, run }: KidSkill, firstTry: boolean): KidSkill {
  if (!firstTry) return { step: Math.max(0, step - 1), run: 0 }
  return run < 2 ? { step, run: run + 1 } : { step: Math.min(TOP_STEP, step + 1), run: 0 }
}

export const KID_ROUND = 6

export const GROUPS = {
  animals: ['cat', 'bunny', 'duck', 'fish', 'frog', 'bee', 'snail'],
  food: ['apple', 'banana', 'carrot', 'iceCream', 'strawberry'],
  'things we ride in': ['car', 'bus', 'boat', 'rocket'],
} satisfies Record<string, Pic[]>

export const PICS: Pic[] = [...Object.values(GROUPS).flat(), 'ball', 'sun', 'flower', 'tree']

/** Their shadows are all roundish, so only one of them may appear in a shadow question. */
const ROUND: Pic[] = ['apple', 'strawberry', 'ball', 'frog']

const PLURALS: Partial<Record<Pic, string>> = { bunny: 'bunnies', fish: 'fish', iceCream: 'ice creams', bus: 'buses', strawberry: 'strawberries' }
export const word = (pic: Pic) => (pic === 'iceCream' ? 'ice cream' : pic)
export const a = (pic: Pic) => `${/^[aeiou]/.test(word(pic)) ? 'an' : 'a'} ${word(pic)}`
const many = (pic: Pic) => PLURALS[pic] ?? `${pic}s`

export type KidVisual =
  /** `size` runs from 0 to 1. */
  | { kind: 'pic'; pic: Pic; size?: number; shadow?: boolean }
  | { kind: 'group'; pic: Pic; count: number }
  | { kind: 'number'; n: number }
  | { kind: 'row'; pics: Pic[] }
  /** All friends are shown first. Then a box covers the one at `hidden`. */
  | { kind: 'hide'; pics: Pic[]; hidden: number }

export interface KidQuestion {
  game: string
  /** Spoken aloud, and shown for grown-ups. */
  say: string
  visual?: KidVisual
  options: KidVisual[]
  answer: number
  /** Spoken after the right answer, so the child also hears why. */
  praise: string
}

type Game = (rng: Rng, step: number) => Omit<KidQuestion, 'game' | 'options' | 'answer'> & { right: KidVisual; wrong: KidVisual[] }

const show = (pic: Pic): KidVisual => ({ kind: 'pic', pic })
const some = (rng: Rng, n: number, not: Pic[] = []) => shuffle(rng, PICS.filter((p) => !not.includes(p))).slice(0, n)
/** How many wrong pictures to offer. */
const extra = (step: number) => [1, 2, 2, 3, 3][step]

export const GAMES: Record<string, Game> = {
  same(rng, step) {
    const [target, ...wrong] = some(rng, 1 + extra(step))
    return {
      say: `Can you find the ${word(target)}?`,
      visual: show(target),
      right: show(target),
      wrong: wrong.map(show),
      praise: `Yes! That is ${a(target)}!`,
    }
  },

  count(rng, step) {
    const [pic] = some(rng, 1)
    const [low, high] = [[1, 3], [1, 5], [3, 7], [3, 10], [5, 10]][step]
    const n = int(rng, low, high)
    const near = Array.from({ length: high - low + 1 }, (_, i) => low + i).filter((k) => k !== n && Math.abs(k - n) <= 3)
    return {
      say: `How many ${many(pic)} can you count?`,
      visual: { kind: 'group', pic, count: n },
      right: { kind: 'number', n },
      wrong: shuffle(rng, near).slice(0, extra(step)).map((k) => ({ kind: 'number', n: k })),
      praise: `Yes! ${n} ${n === 1 ? word(pic) : many(pic)}!`,
    }
  },

  next(rng, step) {
    const [p, q, r, ...others] = some(rng, 6)
    const units = [[[p, q]], [[p, q]], [[p, p, q], [p, q, q]], [[p, q, r], [p, p, q], [p, q, q]], [[p, q, r]]]
    const unit = pick(rng, units[step])
    const row = [...unit, ...unit, ...unit].slice(0, [4, int(rng, 3, 4), 5, 5, 5][step])
    const right = unit[row.length % unit.length]
    const inRow = [...new Set(unit)].filter((x) => x !== right)
    return {
      say: 'Look at the pattern. What comes next?',
      visual: { kind: 'row', pics: row },
      right: show(right),
      wrong: [...inRow, ...others].slice(0, extra(step)).map(show),
      praise: `Yes! The ${word(right)} comes next!`,
    }
  },

  odd(rng, step) {
    if (step < 3) {
      const [pic, other] = some(rng, 2)
      const same = step === 0 ? [pic, pic] : [pic, pic, pic]
      return {
        say: `${step === 0 ? 'Two' : 'Three'} are the same. Which one is different?`,
        right: show(other),
        wrong: same.map(show),
        praise: `Yes! The ${word(other)} is different!`,
      }
    }
    const [[name, group], [, rest]] = shuffle(rng, Object.entries(GROUPS))
    const odd = pick(rng, rest)
    return {
      say: 'Which one does not belong with the others?',
      right: show(odd),
      wrong: shuffle(rng, group).slice(0, 3).map(show),
      praise: `Yes! The others are ${name}. The ${word(odd)} is not!`,
    }
  },

  shadow(rng, step) {
    const [target] = some(rng, 1)
    const wrong = some(rng, PICS.length, [target]).filter((p, i, all) => {
      const roundOnes = [target, ...all.slice(0, i)].filter((x) => ROUND.includes(x))
      return !ROUND.includes(p) || roundOnes.length === 0
    })
    return {
      say: 'Which one makes this shadow?',
      visual: { kind: 'pic', pic: target, shadow: true },
      right: show(target),
      wrong: wrong.slice(0, extra(step)).map(show),
      praise: `Yes! It is the ${word(target)}!`,
    }
  },

  size(rng, step) {
    const [pic] = some(rng, 1)
    const sizes = [[0.4, 1], [0.4, 0.68, 1], [0.5, 0.72, 1], [0.34, 0.54, 0.76, 1], [0.46, 0.6, 0.78, 1]][step]
    const biggest = rng() < 0.5
    const [right, ...wrong] = (biggest ? [...sizes].reverse() : sizes).map((size): KidVisual => ({ kind: 'pic', pic, size }))
    const ask = biggest ? 'biggest' : 'smallest'
    return { say: `Which ${word(pic)} is the ${ask}?`, right, wrong, praise: `Yes! That is the ${ask} ${word(pic)}!` }
  },

  hide(rng, step) {
    // Animals only, so "who" is always the right word.
    const animals = shuffle(rng, GROUPS.animals)
    const pics = animals.slice(0, [2, 2, 3, 4, 4][step])
    const hidden = int(rng, 0, pics.length - 1)
    return {
      say: 'Who is hiding in the box?',
      visual: { kind: 'hide', pics, hidden },
      right: show(pics[hidden]),
      wrong: animals.slice(-extra(step)).map(show),
      praise: `Yes! The ${word(pics[hidden])} was hiding!`,
    }
  },

  more(rng, step) {
    const [pic] = some(rng, 1)
    const [low, high] = [[1, 2], [1, 3], [2, 5], [3, 6], [4, 7]][step]
    const fewer = int(rng, low, high)
    // A big gap is easy to see, a small one needs counting.
    const count = fewer + [3, int(rng, 2, 3), int(rng, 2, 3), int(rng, 2, 3), 2][step]
    return {
      say: `Which side has more ${many(pic)}?`,
      right: { kind: 'group', pic, count },
      wrong: [{ kind: 'group', pic, count: fewer }],
      praise: `Yes! ${count} is more than ${fewer}!`,
    }
  },
}

export function makeKidQuestion(game: string, rng: Rng, step: number): KidQuestion {
  const { right, wrong, ...rest } = GAMES[game](rng, step)
  const options = shuffle(rng, [right, ...wrong])
  return { game, ...rest, options, answer: options.indexOf(right) }
}

/** Six different games in random order, so no two questions in a row feel the same. */
export const kidRound = (rng: Rng) => shuffle(rng, Object.keys(GAMES)).slice(0, KID_ROUND)

/** One spoken line of help. `pics` light up in the question and `options` in the answers. */
export interface HintStep {
  say: string
  pics?: number[]
  options?: number[]
}

/** Help that fits the mistake. The question is asked again after it. The box game has no steps: it opens the box again. */
export function kidHint(q: KidQuestion, tapped: number): HintStep[] {
  const { visual, options, answer } = q
  const pic = options.map((o) => ('pic' in o ? o.pic : null))
  const mine = pic[tapped]

  if (visual?.kind === 'pic' && mine) {
    return visual.shadow
      ? [{ say: `Good try! This is the shadow of ${a(mine)}.`, options: [tapped] }, { say: 'But this shadow is different.', pics: [0] }]
      : [{ say: `Good try! That is ${a(mine)}.`, options: [tapped] }, { say: `Here is the ${word(visual.pic)}.`, pics: [0] }]
  }
  if (visual?.kind === 'group') {
    const all = Array.from({ length: visual.count }, (_, i) => i)
    return [{ say: "Good try! Let's count together." }, ...all.map((i) => ({ say: `${i + 1}`, pics: all.slice(0, i + 1) }))]
  }
  if (visual?.kind === 'row') return [{ say: "Good try! Let's say it together." }, ...visual.pics.map((p, i) => ({ say: word(p), pics: [i] }))]
  if (visual) return []

  if (q.game === 'more') {
    return options.flatMap((o, i) => (o.kind === 'group' ? [{ say: `This side has ${o.count} ${o.count === 1 ? word(o.pic) : many(o.pic)}.`, options: [i] }] : []))
  }
  if (q.game === 'size') {
    const sizes = options.map((o) => (o.kind === 'pic' ? (o.size ?? 1) : 1))
    const bigger = sizes[answer] > sizes[tapped]
    const better = sizes.flatMap((s, i) => (s !== sizes[tapped] && s > sizes[tapped] === bigger ? [i] : []))
    return [{ say: `Good try! ${better.length === 1 ? 'This one is' : 'These are'} ${bigger ? 'bigger' : 'smaller'}.`, options: better }]
  }
  const others = pic.filter((_, i) => i !== answer)
  const group = new Set(others).size > 1 && Object.entries(GROUPS).find(([, pics]) => others.every((p) => (pics as (Pic | null)[]).includes(p)))
  return [
    { say: "Good try! Let's name them." },
    ...pic.flatMap((p, i) => (p ? [{ say: word(p), options: [i] }] : [])),
    ...(group ? [{ say: `Three are ${group[0]}.`, options: others.map((p) => pic.indexOf(p)) }] : []),
  ]
}
