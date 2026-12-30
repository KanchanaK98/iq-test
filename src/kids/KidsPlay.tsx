import { useEffect, useState } from 'react'
import type { Update } from '../App'
import { Confetti } from '../components/Confetti'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { Quit, popupOpen } from '../components/Quit'
import type { Save } from '../game/storage'
import { Link } from '../lib/route'
import { hush, play, say } from '../lib/sound'
import { type HintStep, KID_ROUND, type KidLevel, type KidQuestion, PICS, type Pic, a, kidHint, kidRound, makeKidQuestion, nudge, word } from './games'
import { KidVisualView, Picture } from './KidPicture'


export function KidsPlay({ level, save, update }: { level: KidLevel; save: Save; update: Update }) {
  const [games, setGames] = useState(() => kidRound(Math.random))
  const [index, setIndex] = useState(0)
  const [question, setQuestion] = useState(() => makeKidQuestion(games[0], Math.random, save.kidSkill[level].step))
  const [prize, setPrize] = useState<Pic | 'all' | null>(null)

  const show = (round: string[], i: number, step: number) => {
    setIndex(i)
    setQuestion(makeKidQuestion(round[i], Math.random, step))
  }
  const next = (firstTry: boolean) => {
    scrollTo(0, 0)
    const { kidSkill } = update((s) => ({ ...s, kidSkill: { ...s.kidSkill, [level]: nudge(s.kidSkill[level], firstTry) } }))
    if (index + 1 < games.length) return show(games, index + 1, kidSkill[level].step)
    const left = PICS.filter((p) => !save.stickers.includes(p))
    const sticker = left[Math.floor(Math.random() * left.length)]
    // Saved before the present is opened, so closing the game early never loses it.
    if (sticker) update((s) => ({ ...s, stickers: [...new Set([...s.stickers, sticker])] }))
    setPrize(sticker ?? 'all')
  }
  const again = () => {
    const round = kidRound(Math.random)
    setGames(round)
    show(round, 0, save.kidSkill[level].step)
    setPrize(null)
  }

  return (
    <div className="kids">
      <div className="kid-top">
        <Quit to="/kids" note="The stickers you already won are safe." spoken="Do you want to stop playing?" />
        <div className="kid-stars" role="img" aria-label={`Question ${Math.min(index + 1, KID_ROUND)} of ${KID_ROUND}`}>
          {games.map((_, i) => (
            <svg key={i} viewBox="0 0 24 24" className={prize || i < index ? 'on' : i === index ? 'now' : ''}>
              <path d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.300L12 18.100l-6.500 3.500 1.300-7.300L1.500 9.200l7.300-1z" />
            </svg>
          ))}
        </div>
      </div>
      {prize ? <Present prize={prize} onAgain={again} /> : <Question key={index} question={question} onDone={next} />}
    </div>
  )
}

/** Waits while the quit popup is open, so nothing talks or moves on behind it. */
function every(ms: number, run: () => void) {
  const id = setInterval(() => popupOpen() || run(), ms)
  return () => clearInterval(id)
}

/** Long enough for the voice to finish the line. */
const readTime = (text: string) => Math.max(1500, 900 + text.length * 90)

function Question({ question, onDone }: { question: KidQuestion; onDone: (firstTry: boolean) => void }) {
  const { game, say: ask, visual, options, answer, praise } = question
  const hiding = visual?.kind === 'hide' ? visual : null
  const [peek, setPeek] = useState(!!hiding)
  const [missed, setMissed] = useState<number[]>([])
  const [solved, setSolved] = useState(false)
  /** Help that is still to be spoken. */
  const [help, setHelp] = useState<HintStep[]>([])
  const step = help[0]
  /** Small enough to stand next to Noggin, which leaves room for the answers on a phone. */
  const beside = visual?.kind === 'pic' || (visual?.kind === 'group' && visual.count <= 5)
  const done = () => onDone(missed.length === 0)
  const names = hiding?.pics.map(a) ?? []
  const look = `${missed.length ? 'Good try!' : 'Look!'} Here is ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}.`

  useEffect(() => {
    if (solved) {
      play('right')
      say(praise)
      return every(4500, done)
    }
    if (peek) {
      say(look)
      return every(2500 + names.length * 1000, () => setPeek(false))
    }
    if (step) {
      say(step.say)
      return every(readTime(step.say), () => setHelp(help.slice(1)))
    }
    say(ask)
    // Asks again when the child has gone quiet.
    return every(14_000, () => say(ask))
  }, [peek, help, solved])
  useEffect(() => hush, [])

  const choose = (i: number) => {
    if (solved || missed.includes(i)) return
    if (i === answer) setSolved(true)
    else {
      play('show')
      setMissed([...missed, i])
      setHelp(kidHint(question, i))
      setPeek(!!hiding)
    }
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.repeat && !peek && !popupOpen() && options[Number(e.key) - 1]) choose(Number(e.key) - 1)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  return (
    <>
      <div className={`kid-ask${beside ? ' beside' : ''}`}>
        <button className="kid-hear" onClick={() => (step ? setHelp([]) : say(peek ? look : ask))} aria-label="Hear it again">
          <Mascot size={92} mood={solved ? 'happy' : 'idle'} />
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor" />
            <path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" />
          </svg>
        </button>
        <h1 role="status">{solved ? praise : peek ? look : step ? step.say : ask}</h1>
        {visual && (
          <div className={`kid-card ${visual.kind}`}>
            <KidVisualView visual={visual} open={solved || peek} lit={solved ? undefined : step?.pics} answer={<KidVisualView visual={options[answer]} />} />
          </div>
        )}
      </div>

      {!peek && (
        <div className={`kid-options n${options.length} ${options[0].kind}`} role="group" aria-label="Answers">
          {options.map((option, i) => {
            const wrong = missed.includes(i)
            const state = solved
              ? i === answer ? 'yes' : 'gone'
              : step?.options?.includes(i) ? 'lit' : wrong ? 'gone' : !step && missed.length >= 2 && i === answer ? 'hint' : ''
            return (
              <button key={i} className={state} aria-disabled={solved || wrong} onClick={() => choose(i)}>
                {/* A wrong picture turns into its own shadow, to compare. */}
                <KidVisualView visual={wrong && game === 'shadow' && option.kind === 'pic' ? { ...option, shadow: true } : option} />
              </button>
            )
          })}
        </div>
      )}
      {solved && (
        <button className="kid-go" onClick={done} autoFocus aria-label="Next">
          <Icon name="play" size={34} />
        </button>
      )}
    </>
  )
}

function Present({ prize, onAgain }: { prize: Pic | 'all'; onAgain: () => void }) {
  const [open, setOpen] = useState(false)
  const text = !open
    ? 'You did it! Tap the present!'
    : prize === 'all'
      ? 'Wow! You have every sticker!'
      : `Hooray! You got ${a(prize)} sticker!`
  useEffect(() => {
    if (open) play('win')
    say(text)
    return hush
  }, [open])

  return (
    <>
      <h1 className="kid-title" role="status">{text}</h1>
      {open ? (
        <>
          <Confetti />
          <div className="kid-sticker big">{prize === 'all' ? <Mascot size={170} mood="happy" /> : <Picture pic={prize} />}</div>
          <button className="kid-go" onClick={onAgain} autoFocus aria-label="Play again"><Icon name="play" size={34} /></button>
          <Link href="/kids/stickers" className="second">My sticker book</Link>
        </>
      ) : (
        <button className="kid-present" onClick={() => setOpen(true)} autoFocus aria-label="Open the present">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path d="M12 42h76v50H12z" fill="#e8475d" />
            <path d="M6 30h88v18H6z" fill="#c62f45" />
            <path d="M43 30h14v62H43z" fill="#ffc91f" />
            <path d="M50 30Q28 28 26 14 34 2 50 30zM50 30q22-2 24-16Q66 2 50 30z" fill="#ffc91f" stroke="#e0a800" strokeWidth="3" />
          </svg>
        </button>
      )}
    </>
  )
}

export function Stickers({ save }: { save: Save }) {
  useEffect(() => {
    say('This is your sticker book! Finish a game to win a new sticker.')
    return hush
  }, [])
  return (
    <div className="kids">
      <h1 className="kid-title">My sticker book</h1>
      <p className="kid-note">{save.stickers.length} of {PICS.length} stickers</p>
      <ul className="kid-book">
        {PICS.map((pic) => {
          const mine = save.stickers.includes(pic)
          return (
            <li key={pic}>
              {mine ? (
                <button className="kid-sticker" onClick={() => say(word(pic))}><Picture pic={pic} /></button>
              ) : (
                <span className="kid-sticker missing" role="img" aria-label="Not found yet">?</span>
              )}
            </li>
          )
        })}
      </ul>
      <p className="kid-note">
        Finish a game to win a new sticker. Can you collect all {PICS.length}? Tap a sticker to hear its name.
      </p>
      <Link href="/kids" className="kid-go wide" aria-label="Play" title="Play"><Icon name="play" size={34} /></Link>
    </div>
  )
}
