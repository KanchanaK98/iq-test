import type { Category, Generator } from '../types'
import { analogy } from './analogy'
import { logic } from './logic'
import { matrix } from './matrix'
import { memory } from './memory'
import { oddOneOut } from './oddOneOut'
import { rotation } from './rotation'
import { sequence } from './sequence'

export const GENERATORS: Record<Category, Generator> = { matrix, sequence, logic, rotation, memory, oddOneOut, analogy }
export const CATEGORIES = Object.keys(GENERATORS) as Category[]
