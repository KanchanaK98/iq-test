import { RELATIONS } from '../content/analogies'
import { pick, shuffle } from '../rng'
import type { Generator } from '../types'

export const analogy: Generator = (rng, level) => {
  const { link, pairs } = pick(rng, RELATIONS[level])
  const [[a1, b1], [a2, b2, lure], ...rest] = shuffle(rng, pairs)
  const others = rest.map(([, b]) => b).filter((b) => b !== lure)
  const options = shuffle(rng, [b2, lure, ...others.slice(0, 2)])
  return {
    id: `analogy-${a1}-${b1}-${a2}`,
    category: 'analogy',
    level,
    prompt: 'Which word completes the link?',
    visual: { kind: 'lines', lines: [`${a1} is to ${b1}`, `as ${a2} is to …`] },
    options: options.map((text) => ({ kind: 'text', text })),
    answer: options.indexOf(b2),
    explanation: `The second word is ${link}: ${a1} → ${b1}, so ${a2} → ${b2}.`,
  }
}
