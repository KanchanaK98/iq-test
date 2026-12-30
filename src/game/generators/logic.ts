import { type Rng, hash, int, pick, shuffle } from '../rng'
import { ORDINALS } from '../shapes'
import type { Generator, Level } from '../types'

interface Puzzle {
  prompt: string
  lines: string[]
  answer: string
  wrong: string[]
  explanation: string
}

const NAMES = ['Ana', 'Ben', 'Chi', 'Dev', 'Eli', 'Fay', 'Gus', 'Ivy', 'Kai', 'Lea', 'Max', 'Nia', 'Omar', 'Priya', 'Sam', 'Tara', 'Zoe']

const SCALES = [
  { more: 'is taller than', less: 'is shorter than', top: 'tallest', bottom: 'shortest' },
  { more: 'is older than', less: 'is younger than', top: 'oldest', bottom: 'youngest' },
  { more: 'is faster than', less: 'is slower than', top: 'fastest', bottom: 'slowest' },
]

/** Neighbour-by-neighbour clues, so the order of all people is fixed. */
function ranking(rng: Rng, level: Level): Puzzle {
  const people = shuffle(rng, NAMES).slice(0, level === 'hard' ? 5 : 4)
  const scale = pick(rng, SCALES)
  const last = people.length - 1
  const rank = level === 'easy' ? pick(rng, [0, last]) : int(rng, 1, last - 1)
  const title = rank === 0 ? scale.top : rank === last ? scale.bottom : `${ORDINALS[rank]} ${scale.top}`
  const clues = people.slice(1).map((lower, i) =>
    level !== 'easy' && rng() < 0.5 ? `${lower} ${scale.less} ${people[i]}.` : `${people[i]} ${scale.more} ${lower}.`,
  )
  return {
    prompt: `Who is the ${title}?`,
    lines: shuffle(rng, clues),
    answer: people[rank],
    wrong: shuffle(rng, people.filter((_, i) => i !== rank)).slice(0, 3),
    explanation: `From ${scale.top} to ${scale.bottom}: ${people.join(', ')}. So the ${title} is ${people[rank]}.`,
  }
}

const GROUPS = ['blims', 'torps', 'zindles', 'quavs', 'mibs', 'flonks', 'drels', 'snorps', 'wubs', 'grints', 'plooms', 'yaffs']

interface Form {
  given: string[]
  follows: string
  wrong: string[]
  why: string
}
/** A, B, C and D stand for made-up groups. The tests check each form against every possible world. */
const FORMS: Record<Level, Form[]> = {
  easy: [
    {
      given: ['All A are B', 'All B are C'],
      follows: 'All A are C',
      wrong: ['All C are A', 'No A are C', 'All B are A'],
      why: 'All A are B, and all B are C. So all A are C.',
    },
    {
      given: ['All A are B', 'No B are C'],
      follows: 'No A are C',
      wrong: ['All A are C', 'All B are A', 'All C are B'],
      why: 'All A are B, and no B are C. So no A are C.',
    },
  ],
  medium: [
    {
      given: ['All A are B', 'Some A are C'],
      follows: 'Some B are C',
      wrong: ['All B are C', 'No B are C', 'All C are A'],
      why: 'Some A are C, and all A are B. So some B are C.',
    },
    {
      given: ['No A are B', 'All C are B'],
      follows: 'No A are C',
      wrong: ['Some A are C', 'All B are C', 'All A are C'],
      why: 'All C are B, but no A are B. So no A are C.',
    },
  ],
  hard: [
    {
      given: ['No A are B', 'Some C are A'],
      follows: 'Some C are not B',
      wrong: ['No C are B', 'All C are A', 'Some C are B'],
      why: 'Some C are A, and no A are B. So those C are not B. The other C could be anything.',
    },
    {
      given: ['All A are B', 'Some C are not B'],
      follows: 'Some C are not A',
      wrong: ['No C are A', 'Some C are A', 'All B are A'],
      why: 'All A are B, so anything that is not B cannot be A. Some C are not B, so those C are not A.',
    },
    {
      given: ['All A are B', 'All B are C', 'No C are D'],
      follows: 'No A are D',
      wrong: ['Some C are not B', 'All C are A', 'Some A are D'],
      why: 'All A are B and all B are C, so all A are C. No C are D, so no A are D.',
    },
  ],
}

function groups(rng: Rng, level: Level): Puzzle {
  const words = shuffle(rng, GROUPS)
  const fill = (text: string) => text.replace(/\b[ABCD]\b/g, (letter) => words['ABCD'.indexOf(letter)])
  const { given, follows, wrong, why } = pick(rng, FORMS[level])
  return {
    prompt: 'If this is true, what must also be true?',
    lines: given.map((g) => `${fill(g)}.`),
    answer: fill(follows),
    wrong: wrong.map(fill),
    explanation: fill(why),
  }
}

const DEEDS = ['ate the last cookie', 'broke the vase', 'hid the remote', 'let the cat out', 'finished the milk']

/** Four suspects. Trying each one as the culprit leaves exactly one that fits the rule. */
function whoDidIt(rng: Rng, level: Level): Puzzle {
  const people = shuffle(rng, NAMES).slice(0, 4)
  const truths = level === 'hard' ? 1 : 3
  for (;;) {
    const claims = people.map((speaker) => ({ speaker, about: pick(rng, people), did: rng() < 0.4 }))
    const honest = (culprit: string) => claims.filter((c) => (c.about === culprit) === c.did)
    const culprits = people.filter((p) => honest(p).length === truths)
    // Repeated claims would make the puzzle too easy.
    const varied = new Set(claims.map((c) => c.about + c.did)).size === claims.length
    if (culprits.length !== 1 || !varied) continue
    const [culprit] = culprits
    const odd = truths === 1 ? honest(culprit)[0] : claims.find((c) => !honest(culprit).includes(c))!
    const word = truths === 1 ? 'telling the truth' : 'lying'
    return {
      prompt: `Who ${pick(rng, DEEDS)}?`,
      lines: [
        `Only one of them is ${word}.`,
        ...claims.map(({ speaker, about, did }) => {
          const who = about === speaker ? 'me' : about
          return `${speaker}: “It was ${did ? '' : 'not '}${who}.”`
        }),
      ],
      answer: culprit,
      wrong: people.filter((p) => p !== culprit),
      explanation: `If it was ${culprit}, only ${odd.speaker} is ${word}. With any other name, that count is not one.`,
    }
  }
}

export const logic: Generator = (rng, level) => {
  const { prompt, lines, answer, wrong, explanation } = pick(
    rng,
    level === 'easy' ? [ranking, groups] : [ranking, groups, whoDidIt],
  )(rng, level)
  const options = shuffle(rng, [answer, ...wrong])
  return {
    id: `logic-${hash(prompt + lines.join()).toString(36)}`,
    category: 'logic',
    level,
    prompt,
    visual: { kind: 'lines', lines },
    options: options.map((text) => ({ kind: 'text', text })),
    answer: options.indexOf(answer),
    explanation,
  }
}
