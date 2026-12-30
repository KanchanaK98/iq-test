import { type Rng, int, pick, shuffle } from './rng'
import type { Cell } from './types'

/** Every figure fits in a box of this many squares, so all are drawn at one scale. */
export const BOX = 4

/** Moves the figure to the top left corner and sorts it, so equal figures compare as equal. */
function tidy(cells: Cell[]): Cell[] {
  const left = Math.min(...cells.map(([x]) => x))
  const top = Math.min(...cells.map(([, y]) => y))
  return cells.map(([x, y]): Cell => [x - left, y - top]).sort((p, q) => p[1] - q[1] || p[0] - q[0])
}

/** Turns the figure clockwise by a number of quarter turns. */
export function turn(cells: Cell[], quarters: number): Cell[] {
  let out = cells
  for (let i = 0; i < quarters; i++) out = out.map(([x, y]): Cell => [-y, x])
  return tidy(out)
}

export const flip = (cells: Cell[]): Cell[] => tidy(cells.map(([x, y]): Cell => [-x, y]))

const looks = (cells: Cell[]) => [0, 1, 2, 3].map((q) => String(turn(cells, q)))
/** True when one figure is the other, only turned. */
const sameTurned = (a: Cell[], b: Cell[]) => looks(a).includes(String(tidy(b)))

const neighbours = (cells: Cell[]) => {
  const taken = new Set(cells.map(String))
  return cells
    .flatMap(([x, y]): Cell[] => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]])
    .filter((c) => !taken.has(String(c)))
}
const fits = (cells: Cell[]) => tidy(cells).every(([x, y]) => x < BOX && y < BOX)

function grow(rng: Rng, size: number): Cell[] {
  const cells: Cell[] = [[0, 0]]
  while (cells.length < size) cells.push(pick(rng, neighbours(cells)))
  return cells
}

/** A figure that looks different after every turn, and cannot be turned into its mirror image. */
export function twistyFigure(rng: Rng, size: number): Cell[] {
  for (;;) {
    const cells = tidy(grow(rng, size))
    if (fits(cells) && new Set(looks(cells)).size === 4 && !sameTurned(cells, flip(cells))) return cells
  }
}

const connected = (cells: Cell[]) => {
  const left = new Set(cells.map(String))
  const visit = ([x, y]: Cell) => {
    if (!left.delete(String([x, y]))) return
    visit([x + 1, y])
    visit([x - 1, y])
    visit([x, y + 1])
    visit([x, y - 1])
  }
  visit(cells[0])
  return left.size === 0
}

/** The same figure with one square moved, never a turned or flipped copy of the original. */
export function moveOne(rng: Rng, cells: Cell[]): Cell[] {
  for (;;) {
    const rest = shuffle(rng, cells).slice(1)
    const moved = tidy([...rest, pick(rng, neighbours(rest))])
    if (connected(moved) && fits(moved) && !sameTurned(cells, moved) && !sameTurned(flip(cells), moved))
      return turn(moved, int(rng, 0, 3))
  }
}
