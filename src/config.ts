import type { Category, Level, Mode } from './game/types'

export const GAME_NAME = 'Noggin Quest'
export const ROUND_LENGTH = 15
export const PASS_PERCENT = 70
export const EXTRA_TIME_MS = 15_000

export const TIME_LIMIT_MS: Record<Level, number> = { easy: 45_000, medium: 35_000, hard: 25_000 }

/** Lowest and highest IQ-style score a round can give. Playful, not clinical. */
export const IQ_RANGE: Record<Mode, [number, number]> = {
  easy: [75, 110],
  medium: [85, 125],
  hard: [95, 145],
  daily: [80, 135],
}

export const LEVELS: Level[] = ['easy', 'medium', 'hard']
export const MODE_NAMES: Record<Mode, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard', daily: 'Daily challenge' }
export const CATEGORY_NAMES: Record<Category, string> = {
  matrix: 'Pattern grids',
  sequence: 'Number sequences',
  logic: 'Logic',
  rotation: 'Turning shapes',
  memory: 'Memory',
  oddOneOut: 'Odd one out',
  analogy: 'Word links',
}
