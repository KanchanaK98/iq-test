import { useState } from 'react'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import type { Save } from '../game/storage'
import { Link } from '../lib/route'
import { play, say } from '../lib/sound'
import { PICS } from './games'
import { Picture } from './KidPicture'

const HELLOS = ["Hello! I'm Noggin!", 'That tickles!', "Let's play a game!", 'Boing!']

export function KidsHome({ save }: { save: Save }) {
  const [taps, setTaps] = useState(0)
  const greet = () => {
    play('right')
    say(HELLOS[taps % HELLOS.length])
    setTaps(taps + 1)
  }
  // iPhones only speak after speech was started by a tap, so each link starts it.
  const wake = () => say(' ')
  return (
    <div className="kids">
      <button className="kid-mascot" onClick={greet} aria-label="Say hello to Noggin">
        <Mascot key={taps} size={150} mood={taps ? 'happy' : 'idle'} />
      </button>
      <h1 className="kid-title">Play with Noggin!</h1>
      <div className="kid-levels">
        <Link href="/kids/little" onClickCapture={wake}><Picture pic="duck" /><strong>Ages 3 and 4</strong></Link>
        <Link href="/kids/big" onClickCapture={wake}><Picture pic="rocket" /><strong>Age 5</strong></Link>
      </div>
      <div className="kid-book-link">
        <Link href="/kids/stickers" className="second" onClickCapture={wake}>My sticker book ({save.stickers.length} of {PICS.length})</Link>
        <p>Every finished game wins a picture sticker. They are all kept in this book!</p>
      </div>
      <p className="kid-note">
        <b>For grown-ups:</b> turn the sound on, because every question is read aloud in English. The games get
        easier or harder to suit your child. There is no timer, no score and nothing to lose. It is a game, not a test of your child.
      </p>
      <Link href="/" className="round" aria-label="Back to the main game" title="Back to the main game"><Icon name="home" /></Link>
    </div>
  )
}
