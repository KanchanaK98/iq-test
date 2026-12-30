import { type Rng, hash, int, pick, shuffle } from '../rng'
import { COUNTS, FILLS, FORMS, ORDINALS, describeShape, randomShape } from '../shapes'
import type { Generator, Level, Shape, Visual } from '../types'

interface Task {
  prompt: string
  frames: Visual[]
  frameMs: number
  answer: Visual
  wrong: Visual[]
  explanation: string
}

const FRAMES: Record<Level, number> = { easy: 4, medium: 5, hard: 6 }
const FRAME_MS: Record<Level, number> = { easy: 1200, medium: 1000, hard: 800 }

const key = (s: Shape) => describeShape(s)
function differentShapes(rng: Rng, n: number): Shape[] {
  const shapes = new Map<string, Shape>()
  while (shapes.size < n) {
    const shape = randomShape(rng)
    shapes.set(key(shape), shape)
  }
  return [...shapes.values()]
}
const show = (shape: Shape): Visual => ({ kind: 'shape', shape })
const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
const where = (cell: number, size: number) => `row ${Math.floor(cell / size) + 1}, column ${(cell % size) + 1}`

const TASKS: ((rng: Rng, level: Level) => Task)[] = [
  function shapeOrder(rng, level) {
    const shapes = differentShapes(rng, FRAMES[level])
    const at = int(rng, 0, shapes.length - 1)
    return {
      prompt: `Which tile came ${ORDINALS[at]}?`,
      frames: shapes.map(show),
      frameMs: FRAME_MS[level],
      answer: show(shapes[at]),
      wrong: shuffle(rng, shapes.filter((_, i) => i !== at)).slice(0, 3).map(show),
      explanation: `The ${ORDINALS[at]} tile showed ${describeShape(shapes[at])}.`,
    }
  },

  function notShown(rng, level) {
    const shapes = differentShapes(rng, FRAMES[level])
    const seen = new Set(shapes.map(key))
    let fresh: Shape
    // Close to a tile that was shown, so a vague memory is not enough.
    do {
      fresh = { ...pick(rng, shapes) }
      const attr = pick(rng, ['form', 'fill', 'count'] as const)
      Object.assign(fresh, { [attr]: pick<string | number>(rng, { form: FORMS, fill: FILLS, count: COUNTS }[attr]) })
    } while (seen.has(key(fresh)))
    return {
      prompt: 'Which tile was NOT shown?',
      frames: shapes.map(show),
      frameMs: FRAME_MS[level],
      answer: show(fresh),
      wrong: shuffle(rng, shapes).slice(0, 3).map(show),
      explanation: `${capital(describeShape(fresh))} never appeared. The other three did.`,
    }
  },

  function lightOrder(rng, level) {
    const cells = shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, FRAMES[level])
    const at = int(rng, 0, cells.length - 1)
    const light = (cell: number): Visual => ({ kind: 'lights', size: 3, on: [cell] })
    return {
      prompt: `Which square lit up ${ORDINALS[at]}?`,
      frames: cells.map(light),
      frameMs: FRAME_MS[level],
      answer: light(cells[at]),
      wrong: shuffle(rng, cells.filter((_, i) => i !== at)).slice(0, 3).map(light),
      explanation: `The ${ORDINALS[at]} light was in ${where(cells[at], 3)}.`,
    }
  },

  function lightPattern(rng, level) {
    const size = level === 'easy' ? 3 : 4
    const lit = { easy: int(rng, 3, 4), medium: 5, hard: 7 }[level]
    const board = Array.from({ length: size * size }, (_, i) => i)
    const sorted = (on: number[]) => [...on].sort((x, y) => x - y)
    const pattern = sorted(shuffle(rng, board).slice(0, lit))
    const move = (on: number[]) =>
      sorted([...shuffle(rng, on).slice(1), pick(rng, board.filter((c) => !on.includes(c)))])
    const drawn = new Map([[String(pattern), pattern]])
    // Each decoy moves one light of an earlier option, so the answer is not the "middle" one.
    while (drawn.size < 4) {
      const decoy = move(pick(rng, [...drawn.values()]))
      drawn.set(String(decoy), decoy)
    }
    const [answer, ...wrong] = [...drawn.values()].map((on): Visual => ({ kind: 'lights', size, on }))
    return {
      prompt: 'Which pattern did you see?',
      frames: [answer],
      frameMs: { easy: 2200, medium: 2000, hard: 1800 }[level],
      answer,
      wrong,
      explanation: `The pattern had ${lit} lights. Each of the others has at least one light in a different place.`,
    }
  },
]

export const memory: Generator = (rng, level) => {
  const { prompt, frames, frameMs, answer, wrong, explanation } = pick(rng, TASKS)(rng, level)
  const options = shuffle(rng, [answer, ...wrong])
  return {
    id: `memory-${hash(prompt + JSON.stringify(frames)).toString(36)}`,
    category: 'memory',
    level,
    prompt,
    visual: { kind: 'memory', frames, frameMs },
    options,
    answer: options.indexOf(answer),
    explanation,
  }
}
