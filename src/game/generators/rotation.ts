import { flip, moveOne, turn, twistyFigure } from '../blocks'
import { hash, int, shuffle } from '../rng'
import type { Cell, Generator } from '../types'

const SIZE = { easy: [5, 6], medium: [6, 6], hard: [7, 7] }
const FLIPPED = { easy: 0, medium: 1, hard: 2 }
const TURNS = ['', 'a quarter turn to the right', 'a half turn', 'a quarter turn to the left']

export const rotation: Generator = (rng, level) => {
  const figure = twistyFigure(rng, int(rng, SIZE[level][0], SIZE[level][1]))
  const quarters = int(rng, 1, 3)
  const answer = turn(figure, quarters)

  const drawn = new Map<string, Cell[]>([[String(answer), answer]])
  while (drawn.size < 4) {
    const wrong = drawn.size <= FLIPPED[level] ? turn(flip(figure), int(rng, 0, 3)) : moveOne(rng, figure)
    drawn.set(String(wrong), wrong)
  }
  const options = shuffle(rng, [...drawn.values()])

  return {
    id: `rotation-${hash(JSON.stringify([figure, options])).toString(36)}`,
    category: 'rotation',
    level,
    prompt: 'Which one is the same shape, only turned?',
    visual: { kind: 'blocks', cells: figure },
    options: options.map((cells) => ({ kind: 'blocks', cells })),
    answer: options.indexOf(answer),
    explanation: `Give the shape ${TURNS[quarters]} and it matches. ${
      level === 'easy' ? 'Each of the others has one block in a different place.' : 'The others are flipped or have one block in a different place.'
    }`,
  }
}
