import { EXTRA_TIME_MS, LEVELS, ROUND_LENGTH, TIME_LIMIT_MS } from '../config'
import { CATEGORIES, GENERATORS } from './generators'
import { pick, rngFrom, shuffle } from './rng'
import { currentStreak, pointsFor } from './scoring'
import type { Answer, Level, Mode, Question } from './types'

/** The same seed and mode always give the same questions. The daily challenge has 5 questions of each level. */
export function buildRound(seed: string, mode: Mode): Question[] {
  const rng = rngFrom(`${mode}:${seed}`)
  const order = shuffle(rng, CATEGORIES)
  const slots = shuffle(rng, Array.from({ length: ROUND_LENGTH }, (_, i) => order[i % order.length]))
  const seen = new Set<string>()
  return slots.map((category, i) => {
    const level = mode === 'daily' ? LEVELS[Math.floor((i / ROUND_LENGTH) * LEVELS.length)] : mode
    let question = GENERATORS[category](rng, level)
    while (seen.has(question.id)) question = GENERATORS[category](rng, level)
    seen.add(question.id)
    return question
  })
}

/** Tries a few seeds and keeps the one with the fewest questions the player saw recently. */
export function newRound(level: Level, recentIds: string[]) {
  const recent = new Set(recentIds)
  const attempt = () => {
    const seed = Math.random().toString(36).slice(2, 10)
    const questions = buildRound(seed, level)
    return { seed, questions, repeats: questions.filter((q) => recent.has(q.id)).length }
  }
  let best = attempt()
  for (let i = 0; i < 20 && best.repeats > 0; i++) {
    const next = attempt()
    if (next.repeats < best.repeats) best = next
  }
  return best
}

export type Lifeline = 'fifty' | 'time' | 'skip'

export interface RoundState {
  questions: Question[]
  index: number
  /** 'watch' plays a memory animation. The timer starts after it. */
  phase: 'ready' | 'watch' | 'question' | 'feedback'
  /** Epoch time in ms when the current question runs out. */
  deadline: number
  chosen: number | null
  hidden: number[]
  used: Lifeline[]
  answers: Answer[]
}

export type RoundAction =
  | { type: 'start'; now: number }
  | { type: 'next'; now: number }
  | { type: 'watched'; now: number }
  | { type: 'timeout'; now: number }
  | { type: 'answer'; choice: number; now: number }
  | { type: 'lifeline'; name: Lifeline; now: number }

export const initRound = (questions: Question[]): RoundState => ({
  questions,
  index: 0,
  phase: 'ready',
  deadline: 0,
  chosen: null,
  hidden: [],
  used: [],
  answers: [],
})

function settle(state: RoundState, outcome: Answer['outcome'], now: number, chosen: number | null): RoundState {
  const { category, level } = state.questions[state.index]
  const msLeft = Math.max(0, state.deadline - now)
  const points =
    outcome === 'correct' ? pointsFor(msLeft, TIME_LIMIT_MS[level], currentStreak(state.answers) + 1) : 0
  return { ...state, phase: 'feedback', chosen, answers: [...state.answers, { category, level, outcome, msLeft, points }] }
}

export function roundReducer(state: RoundState, action: RoundAction): RoundState {
  const question = state.questions[state.index]
  const ask = (index: number): RoundState => ({
    ...state,
    index,
    phase: state.questions[index].visual?.kind === 'memory' ? 'watch' : 'question',
    deadline: action.now + TIME_LIMIT_MS[state.questions[index].level],
    chosen: null,
    hidden: [],
  })

  if (action.type === 'start') return state.phase === 'ready' ? ask(0) : state
  if (action.type === 'next')
    return state.phase === 'feedback' && state.index + 1 < state.questions.length ? ask(state.index + 1) : state

  if (action.type === 'watched')
    return state.phase === 'watch' ? { ...ask(state.index), phase: 'question' } : state

  // Everything below needs an open question, so a double tap cannot answer twice.
  if (state.phase !== 'question') return state

  if (action.type === 'timeout') return action.now >= state.deadline ? settle(state, 'timeout', action.now, null) : state

  if (action.type === 'answer') {
    if (!question.options[action.choice] || state.hidden.includes(action.choice)) return state
    return settle(state, action.choice === question.answer ? 'correct' : 'wrong', action.now, action.choice)
  }

  if (state.used.includes(action.name)) return state
  const used = [...state.used, action.name]
  if (action.name === 'skip') return settle({ ...state, used }, 'skipped', action.now, null)
  if (action.name === 'time') return { ...state, used, deadline: state.deadline + EXTRA_TIME_MS }
  const wrong = question.options.map((_, i) => i).filter((i) => i !== question.answer)
  const keep = pick(rngFrom(question.id), wrong)
  return { ...state, used, hidden: wrong.filter((i) => i !== keep) }
}
