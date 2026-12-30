import { useEffect, useReducer, useRef, useState } from 'react'
import type { Update } from '../App'
import { Icon } from '../components/Icon'
import { LIFELINES, Lifelines } from '../components/Lifelines'
import { Mascot } from '../components/Mascot'
import { MemoryWatch } from '../components/MemoryWatch'
import { Quit, popupOpen } from '../components/Quit'
import { Timer } from '../components/Timer'
import { VisualView } from '../components/VisualView'
import { PASS_PERCENT, TIME_LIMIT_MS } from '../config'
import { type Lifeline, buildRound, initRound, newRound, roundReducer } from '../game/round'
import { currentStreak, summarize } from '../game/scoring'
import { type RoundKind, type Save, recordRound } from '../game/storage'
import type { Answer, Level, Mode, Question, RoundResult } from '../game/types'
import { play } from '../lib/sound'
import { Results } from './Results'

interface Props {
  mode: Mode
  kind: RoundKind
  /** Given for the daily and for challenges. A level round picks its own. */
  seed?: string
  target?: number
  save: Save
  update: Update
}

export function Play({ mode, kind, seed, target, save, update }: Props) {
  const deal = () =>
    seed === undefined ? newRound(mode as Level, save.recentIds) : { seed, questions: buildRound(seed, mode) }
  const [round, setRound] = useState(deal)
  const [done, setDone] = useState<{ result: RoundResult; isBest: boolean; newBadges: string[] } | null>(null)

  if (done) {
    const again = () => {
      setRound(deal())
      setDone(null)
      scrollTo(0, 0)
    }
    return <Results {...done} kind={kind} target={target} save={save} onAgain={kind === 'daily' ? undefined : again} />
  }

  const finish = (answers: Answer[]) => {
    const result = summarize(mode, round.seed, answers)
    const isBest = kind === 'level' && result.points > (save.best[mode as Level]?.points ?? 0)
    const next = update((s) => recordRound(s, result, round.questions.map((q) => q.id), kind, target))
    setDone({ result, isBest, newBadges: next.badges.filter((b) => !save.badges.includes(b)) })
    play(result.percent >= PASS_PERCENT ? 'win' : 'end')
    scrollTo(0, 0)
  }
  return <Round questions={round.questions} onDone={finish} />
}

const VERDICTS: Record<Answer['outcome'], string> = {
  correct: 'Correct!',
  wrong: 'Not this time',
  timeout: "Time's up",
  skipped: 'Skipped',
}

function Round({ questions, onDone }: { questions: Question[]; onDone: (answers: Answer[]) => void }) {
  const [state, dispatch] = useReducer(roundReducer, questions, initRound)
  const { index, phase, answers, chosen, hidden, used } = state
  const question = questions[index]
  const promptRef = useRef<HTMLHeadingElement>(null)
  const open = phase === 'question'
  const over = phase === 'feedback'
  const { visual } = question
  const long = question.options.some((o) => o.kind === 'text' && o.text.length > 14)
  const last = answers[answers.length - 1]
  const streak = currentStreak(answers)
  const score = answers.reduce((sum, a) => sum + a.points, 0)

  const answer = (choice: number) => dispatch({ type: 'answer', choice, now: Date.now() })
  const lifeline = (name: Lifeline) => dispatch({ type: 'lifeline', name, now: Date.now() })
  const next = () => (index + 1 === questions.length ? onDone(answers) : dispatch({ type: 'next', now: Date.now() }))

  useEffect(() => {
    if (last && last.outcome !== 'skipped') play(last.outcome === 'correct' ? 'right' : 'wrong')
  }, [answers.length])

  // Moves the reading position to each new question.
  useEffect(() => {
    if (!open) return
    promptRef.current?.focus()
    scrollTo(0, 0)
  }, [open, index])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Holding Enter must not rush past the explanation.
      if (e.repeat) return e.key === 'Enter' ? e.preventDefault() : undefined
      if (e.ctrlKey || e.metaKey || e.altKey || popupOpen()) return
      if (/^[1-9]$/.test(e.key)) answer(Number(e.key) - 1)
      const help = LIFELINES.find((l) => l.key === e.key.toLowerCase())
      if (help) lifeline(help.name)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  if (phase === 'ready') return <Countdown onEnd={() => dispatch({ type: 'start', now: Date.now() })} />

  return (
    <div className="play">
      <div className="status">
        <span>
          <Quit to="/" note="Your points in this round will be lost." />
        </span>
        <span>{index + 1} of {questions.length}</span>
        <span className="score">
          {streak > 1 && <b key={streak} className="streak">{streak} in a row</b>}
          <span>{score.toLocaleString()} pts</span>
        </span>
      </div>
      {visual?.kind === 'memory' && phase === 'watch' ? (
        <>
          <p className="timer hint">The timer starts after this.</p>
          <h1 className="prompt">Watch and remember</h1>
          <MemoryWatch
            key={index}
            frames={visual.frames}
            frameMs={visual.frameMs}
            onEnd={() => dispatch({ type: 'watched', now: Date.now() })}
          />
        </>
      ) : (
        <>
          <Timer
            key={index}
            deadline={state.deadline}
            limitMs={TIME_LIMIT_MS[question.level]}
            running={open}
            onExpire={() => dispatch({ type: 'timeout', now: Date.now() })}
          />
          <h1 ref={promptRef} tabIndex={-1} className="prompt">{question.prompt}</h1>
          {visual && (
            <div className={`v-${visual.kind}`}>
              <VisualView visual={visual} reveal={over ? question.options[question.answer] : undefined} />
            </div>
          )}

          <div className={`options ${question.options[0].kind}${long ? ' long' : ''}${!visual || visual.kind === 'memory' ? ' big' : ''}`} role="group" aria-label="Answers">
            {question.options.map((option, i) => {
              const mark = open ? '' : i === question.answer ? 'right' : i === chosen ? 'wrong' : 'dim'
              return (
                <button
                  key={`${index}-${i}`}
                  className={hidden.includes(i) ? 'removed' : mark}
                  disabled={!open || hidden.includes(i)}
                  onClick={() => answer(i)}
                >
                  <VisualView visual={option} />
                  <kbd aria-hidden="true">{i + 1}</kbd>
                  {mark === 'right' && <span className="mark" role="img" aria-label="right answer">✓</span>}
                  {mark === 'wrong' && <span className="mark" role="img" aria-label="your answer, wrong">✕</span>}
                </button>
              )
            })}
          </div>
        </>
      )}

      {!over ? (
        <Lifelines used={used} disabled={!open} onUse={lifeline} />
      ) : (
        <section className={`feedback ${last.outcome}`}>
          <Mascot size={64} mood={last.outcome === 'correct' ? 'happy' : last.outcome === 'skipped' ? 'idle' : 'sad'} />
          <div role="status">
            <h2>{VERDICTS[last.outcome]} {last.points > 0 && <span>+{last.points}</span>}</h2>
            <p>{question.explanation}</p>
          </div>
          {index + 1 === questions.length ? (
            <button className="primary" autoFocus onClick={next}><Icon name="chart" /> Results</button>
          ) : (
            <button className="primary" autoFocus onClick={next} aria-label="Next" title="Next"><Icon name="next" /></button>
          )}
        </section>
      )}
    </div>
  )
}

function Countdown({ onEnd }: { onEnd: () => void }) {
  const [n, setN] = useState(3)
  useEffect(() => {
    const id = setTimeout(() => (n > 1 ? setN(n - 1) : onEnd()), 700)
    return () => clearTimeout(id)
  }, [n])
  return (
    <div className="countdown">
      <Mascot size={130} />
      <p role="status"><span className="sr">Starting in </span><span key={n} className="pop">{n}</span></p>
    </div>
  )
}
