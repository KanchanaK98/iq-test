import type { Rng } from './rng'

export type Level = 'easy' | 'medium' | 'hard'
export type Mode = Level | 'daily'
export type Category = 'matrix' | 'sequence' | 'logic' | 'rotation' | 'memory' | 'oddOneOut' | 'analogy'

export interface Shape {
  form: 'circle' | 'square' | 'triangle' | 'diamond' | 'star' | 'hexagon'
  fill: 'solid' | 'empty' | 'striped'
  count: 1 | 2 | 3
}

/** Column and row of one square in a block figure. */
export type Cell = [x: number, y: number]

export type Visual =
  | { kind: 'text'; text: string }
  | { kind: 'shape'; shape: Shape }
  | { kind: 'matrix'; cells: (Shape | null)[] }
  | { kind: 'sequence'; terms: number[] }
  | { kind: 'lines'; lines: string[] }
  | { kind: 'blocks'; cells: Cell[] }
  | { kind: 'lights'; size: number; on: number[] }
  | { kind: 'memory'; frames: Visual[]; frameMs: number }

export interface Question {
  /** Built from the content, so the same puzzle always has the same id. */
  id: string
  category: Category
  level: Level
  prompt: string
  visual?: Visual
  options: Visual[]
  answer: number
  explanation: string
}

export type Generator = (rng: Rng, level: Level) => Question

export interface Answer {
  category: Category
  level: Level
  outcome: 'correct' | 'wrong' | 'timeout' | 'skipped'
  msLeft: number
  points: number
}

export interface RoundResult {
  mode: Mode
  seed: string
  answers: Answer[]
  points: number
  percent: number
  iqStyle: number
}
