import { IQ_RANGE, TIME_LIMIT_MS } from '../config'
import type { Answer, Category, Mode, RoundResult } from './types'

/** Correct answers in a row up to now. A skipped question does not break the streak. */
export function currentStreak(answers: Answer[]): number {
  let streak = 0
  for (let i = answers.length - 1; i >= 0; i--) {
    if (answers[i].outcome === 'correct') streak++
    else if (answers[i].outcome !== 'skipped') break
  }
  return streak
}

const speed = (msLeft: number, limitMs: number) => Math.min(1, msLeft / limitMs)

/** `streak` includes the answer being scored. */
export const pointsFor = (msLeft: number, limitMs: number, streak: number) =>
  100 + Math.round(50 * speed(msLeft, limitMs)) + 10 * Math.min(5, streak - 1)

export function summarize(mode: Mode, seed: string, answers: Answer[]): RoundResult {
  const correct = answers.filter((a) => a.outcome === 'correct')
  const accuracy = correct.length / answers.length
  const pace = correct.reduce((sum, a) => sum + speed(a.msLeft, TIME_LIMIT_MS[a.level]), 0) / answers.length
  const [low, high] = IQ_RANGE[mode]
  return {
    mode,
    seed,
    answers,
    points: answers.reduce((sum, a) => sum + a.points, 0),
    percent: Math.round(accuracy * 100),
    iqStyle: Math.round(low + (high - low) * (0.85 * accuracy + 0.15 * pace)),
  }
}

export interface CategoryScore {
  category: Category
  correct: number
  seen: number
  /** At least two thirds right. A round has only two or three questions per category. */
  strong: boolean
}

/** Best category first. */
export function breakdown(answers: Answer[]): CategoryScore[] {
  return [...new Set(answers.map((a) => a.category))]
    .map((category) => {
      const mine = answers.filter((a) => a.category === category)
      const correct = mine.filter((a) => a.outcome === 'correct').length
      return { category, correct, seen: mine.length, strong: correct * 3 >= mine.length * 2 }
    })
    .sort((x, y) => y.correct / y.seen - x.correct / x.seen)
}
