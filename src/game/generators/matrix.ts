import { hash, pick, shuffle } from '../rng'
import { COUNTS, FILLS, FORMS, describeShape, valueWord } from '../shapes'
import type { Generator, Level, Shape } from '../types'

type Attr = keyof Shape
type Rule = 'same' | 'across' | 'down' | 'latin' | 'latinBack'

const ATTR_WORDS: Record<Attr, string> = { form: 'shape', fill: 'fill', count: 'number of shapes' }

/** Which of an attribute's three values a cell uses. */
const INDEX: Record<Rule, (row: number, col: number) => number> = {
  same: () => 0,
  across: (_, col) => col,
  down: (row) => row,
  latin: (row, col) => (row + col) % 3,
  latinBack: (row, col) => (row + 2 * col) % 3,
}

/** One rule for each attribute, handed out in random order. */
const RULE_SETS: Record<Level, [Rule, Rule, Rule][]> = {
  easy: [
    ['across', 'down', 'same'],
    ['latin', 'across', 'same'],
    ['latin', 'down', 'same'],
  ],
  medium: [
    ['across', 'down', 'latin'],
    ['across', 'down', 'latinBack'],
    ['across', 'across', 'down'],
    ['across', 'down', 'down'],
  ],
  hard: [
    ['latin', 'latinBack', 'across'],
    ['latin', 'latinBack', 'down'],
    ['latin', 'latin', 'latinBack'],
    ['latin', 'latinBack', 'latinBack'],
  ],
}

export const matrix: Generator = (rng, level) => {
  const [a, b, c] = shuffle(rng, ['form', 'fill', 'count'] as const)
  const rules: Record<Attr, Rule> = { form: 'same', fill: 'same', count: 'same' }
  ;[rules[a], rules[b], rules[c]] = pick(rng, RULE_SETS[level])

  const values = {
    form: shuffle(rng, FORMS).slice(0, 3),
    fill: shuffle(rng, FILLS),
    count: shuffle(rng, COUNTS),
  }
  const cellAt = (row: number, col: number): Shape => ({
    form: values.form[INDEX[rules.form](row, col)],
    fill: values.fill[INDEX[rules.fill](row, col)],
    count: values.count[INDEX[rules.count](row, col)],
  })
  const grid = [0, 1, 2].flatMap((row) => [0, 1, 2].map((col) => cellAt(row, col)))
  const answer = grid[8]

  // Each wrong value shows up as often as the right one, so the options alone give nothing away.
  const wrong = (attr: Attr) => ({ [attr]: pick(rng, values[attr].filter((v) => v !== answer[attr])) })
  const [wrongA, wrongB, wrongC] = [wrong(a), wrong(b), rules[c] === 'same' ? {} : wrong(c)]
  const options = shuffle<Shape>(rng, [
    answer,
    { ...answer, ...wrongA, ...wrongC },
    { ...answer, ...wrongB, ...wrongC },
    { ...answer, ...wrongA, ...wrongB },
  ])

  const explain = (attr: Attr) => {
    if (rules[attr] === 'same') return ''
    const words = values[attr].map(valueWord)
    if (rules[attr] === 'across') return `Along every row, the ${ATTR_WORDS[attr]} goes ${words.join(' → ')}.`
    if (rules[attr] === 'down') return `Down every column, the ${ATTR_WORDS[attr]} goes ${words.join(' → ')}.`
    return `Every row and column has each ${ATTR_WORDS[attr]} once: ${words.join(', ')}.`
  }

  return {
    id: `matrix-${hash(JSON.stringify(grid)).toString(36)}`,
    category: 'matrix',
    level,
    prompt: 'Which tile completes the grid?',
    visual: { kind: 'matrix', cells: [...grid.slice(0, 8), null] },
    options: options.map((shape) => ({ kind: 'shape', shape })),
    answer: options.indexOf(answer),
    explanation: `${[a, b, c].map(explain).filter(Boolean).join(' ')} So the missing tile is ${describeShape(answer)}.`,
  }
}
