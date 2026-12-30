import { flip, turn, twistyFigure } from '../blocks'
import { HARD_THEMES, THEMES } from '../content/words'
import { type Rng, hash, int, pick, shuffle } from '../rng'
import { COUNTS, FILLS, FORMS, valueWord } from '../shapes'
import type { Generator, Level, Shape, Visual } from '../types'

interface Task {
  prompt: string
  odd: Visual
  rest: Visual[]
  explanation: string
}

const NOT_ONE_OF_US = 'Which one does not belong?'
const text = (value: string | number): Visual => ({ kind: 'text', text: String(value) })

function shapes(rng: Rng, level: Level): Task {
  // The shape itself is the easiest difference to spot.
  const [attr, second, third] = level === 'easy' ? (['form', 'fill', 'count'] as const) : shuffle(rng, ['form', 'fill', 'count'] as const)
  const values = { form: shuffle(rng, FORMS), fill: shuffle(rng, FILLS), count: shuffle(rng, COUNTS) }
  // The other two attributes never split three against one, so they cannot suggest another answer.
  const spread = () => shuffle(rng, pick(rng, [[0, 0, 1, 1], [0, 0, 1, 2]]))
  for (;;) {
    const [s, t] = [spread(), spread()]
    const tiles = [1, 0, 0, 0].map(
      (v, i) => ({ [attr]: values[attr][v], [second]: values[second][s[i]], [third]: values[third][t[i]] }) as unknown as Shape,
    )
    if (new Set(tiles.map((tile) => JSON.stringify([tile.form, tile.fill, tile.count]))).size < 4) continue
    const [one, many] = [values[attr][1], values[attr][0]].map(valueWord)
    const explanation = {
      form: `Three tiles are made of ${many}s. Only one is made of ${one}s.`,
      fill: `Three tiles are ${many}. Only one is ${one}.`,
      count: `Look at how many shapes each tile has. Three tiles have ${many}. Only one has ${one}.`,
    }[attr]
    const [odd, ...rest] = tiles.map((shape): Visual => ({ kind: 'shape', shape }))
    return { prompt: NOT_ONE_OF_US, odd, rest, explanation }
  }
}

function words(rng: Rng, level: Level): Task {
  const [theme, other] = shuffle(rng, level === 'hard' ? HARD_THEMES : THEMES)
  const [group, sibling] = shuffle(rng, Object.keys(theme))
  const from = level === 'easy' ? pick(rng, Object.entries(other)) : ([sibling, theme[sibling]] as const)
  const rest = shuffle(rng, theme[group]).slice(0, 3)
  const odd = pick(rng, from[1])
  return {
    prompt: NOT_ONE_OF_US,
    odd: text(odd),
    rest: rest.map(text),
    explanation: `These are ${group}: ${rest.join(', ')}. The word “${odd}” belongs with ${from[0]}.`,
  }
}

const isPrime = (n: number) => n > 1 && ![2, 3, 5, 7, 11].some((p) => n !== p && n % p === 0)
const isSquare = (n: number) => Number.isInteger(Math.sqrt(n))
const multiple = (k: number) => (n: number) => n % k === 0

/** Traits people notice when only one number has them ("the only even one"). */
const STRIKING = [multiple(2), multiple(5), multiple(10), isPrime, isSquare, (n: number) => n > 99]
/** Traits that three numbers could share, which would make the fourth look odd. */
const SHARED = [
  ...STRIKING,
  ...[3, 4, 6, 7, 8, 9, 11, 12].map(multiple),
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((d) => [
    (n: number) => n % 10 === d,
    (n: number) => Math.floor(n / 10) === d,
  ]),
]
const NUMBER_RULES: Record<'medium' | 'hard', { label: string; test: (n: number) => boolean }[]> = {
  medium: [3, 4, 5, 6].map((k) => ({ label: `multiples of ${k}`, test: multiple(k) })),
  hard: [
    ...[7, 8, 9].map((k) => ({ label: `multiples of ${k}`, test: multiple(k) })),
    { label: 'prime numbers', test: isPrime },
    { label: 'square numbers', test: isSquare },
  ],
}

function numbers(rng: Rng, level: Level): Task {
  const { label, test } = pick(rng, NUMBER_RULES[level === 'hard' ? 'hard' : 'medium'])
  const pool = Array.from({ length: 135 }, (_, i) => i + 10)
  const members = pool.filter(test)
  const outsiders = pool.filter((n) => !test(n))
  for (;;) {
    const rest = shuffle(rng, members).slice(0, 3)
    const odd = pick(rng, outsiders)
    // No trait may single out one of the other three.
    const others = (has: (n: number) => boolean) => rest.filter(has).length
    const clash =
      STRIKING.some((has) => !has(odd) && others(has) === 1) || SHARED.some((has) => has(odd) && others(has) === 2)
    if (!clash)
      return { prompt: NOT_ONE_OF_US, odd: text(odd), rest: rest.map(text), explanation: `Three of these are ${label}. ${odd} is not.` }
  }
}

function flipped(rng: Rng): Task {
  const figure = twistyFigure(rng, int(rng, 5, 6))
  const [odd, ...rest] = [
    turn(flip(figure), int(rng, 0, 3)),
    ...shuffle(rng, [0, 1, 2, 3]).slice(0, 3).map((q) => turn(figure, q)),
  ].map((cells): Visual => ({ kind: 'blocks', cells }))
  return {
    prompt: 'Three are the same shape, turned. Which one is flipped?',
    odd,
    rest,
    explanation: 'You can turn the other three until they match. This one is a mirror image, so turning it never helps.',
  }
}

const TASKS: Record<Level, ((rng: Rng, level: Level) => Task)[]> = {
  easy: [shapes, words],
  medium: [shapes, words, numbers],
  hard: [words, numbers, flipped],
}

export const oddOneOut: Generator = (rng, level) => {
  const { prompt, odd, rest, explanation } = pick(rng, TASKS[level])(rng, level)
  const options = shuffle(rng, [odd, ...rest])
  return {
    id: `odd-${hash(options.map((o) => JSON.stringify(o)).sort().join()).toString(36)}`,
    category: 'oddOneOut',
    level,
    prompt,
    options,
    answer: options.indexOf(odd),
    explanation,
  }
}
