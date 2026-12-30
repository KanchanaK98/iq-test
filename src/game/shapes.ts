import { type Rng, pick } from './rng'
import type { Shape } from './types'

export const FORMS = ['circle', 'square', 'triangle', 'diamond', 'star', 'hexagon'] as const
export const FILLS = ['solid', 'empty', 'striped'] as const
export const COUNTS = [1, 2, 3] as const

const FILL_WORDS: Record<Shape['fill'], string> = { solid: 'solid', empty: 'outlined', striped: 'striped' }
const COUNT_WORDS = { 1: 'one', 2: 'two', 3: 'three' }

export const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth']

export const randomShape = (rng: Rng): Shape => ({ form: pick(rng, FORMS), fill: pick(rng, FILLS), count: pick(rng, COUNTS) })

export const valueWord = (value: Shape[keyof Shape]): string =>
  typeof value === 'number' ? COUNT_WORDS[value] : value in FILL_WORDS ? FILL_WORDS[value as Shape['fill']] : value

/** "three striped stars": used in explanations and by screen readers. */
export const describeShape = ({ form, fill, count }: Shape): string =>
  `${valueWord(count)} ${valueWord(fill)} ${form}${count > 1 ? 's' : ''}`
