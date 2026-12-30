import { type Rng, int, pick, shuffle } from '../rng'
import type { Generator, Level } from '../types'

/** The last term is the answer. The others are shown. */
interface Sequence {
  terms: number[]
  why: string
  /** The most tempting wrong answer, when there is one. */
  lure?: number
}

/** Six terms that each follow from the one before. */
const build = (start: number, next: (n: number, i: number) => number) => {
  const terms = [start]
  for (let i = 0; i < 5; i++) terms.push(next(terms[i], i))
  return terms
}
const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`)

type Rule = (rng: Rng) => Sequence

const BASIC: Rule[] = [
  function add(rng) {
    const step = int(rng, 2, 9)
    const terms = build(int(rng, 1, 20), (n) => n + step)
    return { terms, why: `Add ${step} each time: ${terms[4]} + ${step} = ${terms[5]}.` }
  },
  function subtract(rng) {
    const step = int(rng, 2, 9)
    const terms = build(step * 5 + int(rng, 5, 24), (n) => n - step)
    return { terms, why: `Take away ${step} each time: ${terms[4]} − ${step} = ${terms[5]}.` }
  },
  function multiply(rng) {
    const ratio = pick(rng, [2, 2, 3])
    // Not 1: "1, 2, 4, 8, 16" is also the start of a famous sequence that continues with 31.
    const terms = build(int(rng, 2, ratio === 2 ? 12 : 4), (n) => n * ratio)
    return {
      terms,
      why: `Multiply by ${ratio} each time: ${terms[4]} × ${ratio} = ${terms[5]}.`,
      lure: 2 * terms[4] - terms[3],
    }
  },
  function halve(rng) {
    const terms = build(32 * int(rng, 3, 12), (n) => n / 2)
    return { terms, why: `Halve the number each time: ${terms[4]} ÷ 2 = ${terms[5]}.` }
  },
]

const JUMPS: Rule[] = [
  function growingJumps(rng) {
    const first = int(rng, 1, 5)
    const growth = int(rng, 1, 3)
    const jump = (i: number) => first + growth * i
    const terms = build(int(rng, 1, 15), (n, i) => n + jump(i))
    return {
      terms,
      why: `The jumps grow by ${growth}: ${[0, 1, 2, 3].map((i) => signed(jump(i))).join(', ')}. The next jump is ${signed(jump(4))}, so ${terms[4]} + ${jump(4)} = ${terms[5]}.`,
      lure: terms[4] + jump(3),
    }
  },
  function alternate(rng) {
    const a = int(rng, 3, 9)
    const b = pick(rng, [-2, -1, 1, 2, 3, 4, 5].filter((n) => n !== a))
    const terms = build(int(rng, 1, 15), (n, i) => n + (i % 2 ? b : a))
    return {
      terms,
      why: `Two steps take turns: ${signed(a)}, then ${signed(b)}. Next is ${signed(a)}, so ${terms[4]} + ${a} = ${terms[5]}.`,
      lure: terms[4] + b,
    }
  },
]

function timesPlus(rng: Rng): Sequence {
  const ratio = pick(rng, [2, 2, 3])
  const extra = ratio === 2 ? pick(rng, [-1, 1, 2, 3, 4, 5]) : pick(rng, [-1, 1, 2])
  const terms = build(int(rng, 2, ratio === 2 ? 9 : 3), (n) => n * ratio + extra)
  return {
    terms,
    why: `Multiply by ${ratio}, then ${signed(extra)}: ${terms[4]} × ${ratio} = ${terms[4] * ratio}, and ${signed(extra)} makes ${terms[5]}.`,
    lure: terms[4] * ratio,
  }
}

/** Each term is the sum of the two before it, plus an extra number. */
function sumOfTwo(rng: Rng, extra: number): Sequence {
  const terms = [int(rng, 1, 6), int(rng, 2, 9)]
  while (terms.length < 6) terms.push(terms[terms.length - 1] + terms[terms.length - 2] + extra)
  const sum = `${terms[3]} + ${terms[4]}`
  return {
    terms,
    why: `Add the last two numbers${extra ? `, then ${signed(extra)}` : ''}: ${sum}${extra ? ` + ${extra}` : ''} = ${terms[5]}.`,
    lure: extra ? terms[5] - extra : 2 * terms[4] - terms[3],
  }
}

const MEDIUM: Rule[] = [
  ...JUMPS,
  timesPlus,
  (rng) => sumOfTwo(rng, 0),
  function squares(rng) {
    const first = int(rng, 2, 7)
    const extra = int(rng, 0, 5)
    const terms = Array.from({ length: 6 }, (_, i) => (first + i) ** 2 + extra)
    const plus = extra ? ` + ${extra}` : ''
    return {
      terms,
      why: `These are square numbers${extra ? ` plus ${extra}` : ''}: ${first} × ${first}${plus}, ${first + 1} × ${first + 1}${plus}, and so on. Next is ${first + 5} × ${first + 5}${plus} = ${terms[5]}.`,
      lure: 2 * terms[4] - terms[3],
    }
  },
  function fallingJumps(rng) {
    const first = int(rng, 1, 4)
    const growth = int(rng, 1, 3)
    const jump = (i: number) => first + growth * i
    const terms = build(jump(0) * 5 + growth * 10 + int(rng, 4, 30), (n, i) => n - jump(i))
    return {
      terms,
      why: `Each drop is ${growth} bigger: ${[0, 1, 2, 3].map((i) => signed(-jump(i))).join(', ')}. The next drop is ${jump(4)}, so ${terms[4]} − ${jump(4)} = ${terms[5]}.`,
      lure: terms[4] - jump(3),
    }
  },
]

const HARD: Rule[] = [
  timesPlus,
  (rng) => sumOfTwo(rng, int(rng, 1, 4)),
  function doublingJumps(rng) {
    const first = int(rng, 1, 5)
    const jump = (i: number) => first * 2 ** i
    const terms = build(int(rng, 1, 20), (n, i) => n + jump(i))
    return {
      terms,
      why: `Each jump doubles: ${[0, 1, 2, 3].map((i) => signed(jump(i))).join(', ')}. The next jump is ${signed(jump(4))}, so ${terms[4]} + ${jump(4)} = ${terms[5]}.`,
      lure: terms[4] + jump(3),
    }
  },
  function doubleThenAdd(rng) {
    const extra = pick(rng, [-2, -1, 1, 2, 3, 4, 5])
    const terms = build(int(rng, 3, 12), (n, i) => (i % 2 ? n + extra : n * 2))
    return {
      terms,
      why: `Two steps take turns: ×2, then ${signed(extra)}. Next is ×2, so ${terms[4]} × 2 = ${terms[5]}.`,
      lure: terms[4] + extra,
    }
  },
  function twoInOne(rng) {
    const [a, b] = [int(rng, 1, 30), int(rng, 1, 30)]
    const [stepA, stepB] = shuffle(rng, [2, 3, 4, 5, 6, 7, 8, 9])
    const terms = Array.from({ length: 7 }, (_, i) => (i % 2 ? b + stepB * ((i - 1) / 2) : a + stepA * (i / 2)))
    return {
      terms,
      why: `Two sequences take turns. The 1st, 3rd and 5th numbers go up by ${stepA}: ${terms[0]}, ${terms[2]}, ${terms[4]}, and then ${terms[6]}.`,
      lure: terms[5] + stepB,
    }
  },
]

const RULES: Record<Level, Rule[]> = { easy: [...BASIC, ...JUMPS], medium: MEDIUM, hard: HARD }

export const sequence: Generator = (rng, level) => {
  const { terms, why, lure } = pick(rng, RULES[level])(rng)
  const shown = terms.slice(0, -1)
  const answer = terms[terms.length - 1]
  const last = shown[shown.length - 1]

  // Where the sequence goes if the jumps of its jumps grow steadily. Sometimes that fits too, so never offer it.
  const [p, q, r] = shown.slice(-4)
  const rival = 4 * last - 6 * r + 4 * q - p
  const usable = (n: number) => n > 0 && n !== answer && n !== last && n !== rival
  const near = shuffle(rng, [1, 2, 3, 4, 5, 10])
  const below = near.map((d) => answer - d).filter((n) => usable(n) && n !== lure)
  const above = near.map((d) => answer + d).filter((n) => usable(n) && n !== lure)
  // A random share goes below the answer, so "always pick the middle number" does not work.
  const wrong = lure !== undefined && usable(lure) ? [lure] : []
  wrong.push(...below.slice(0, int(rng, 0, 3 - wrong.length)))
  wrong.push(...above.slice(0, 3 - wrong.length))
  const options = shuffle(rng, [answer, ...wrong])

  return {
    id: `sequence-${shown.join('-')}`,
    category: 'sequence',
    level,
    prompt: 'Which number comes next?',
    visual: { kind: 'sequence', terms: shown },
    options: options.map((n) => ({ kind: 'text', text: String(n) })),
    answer: options.indexOf(answer),
    explanation: why,
  }
}
