import { useRef } from 'react'
import { navigate } from '../lib/route'
import { say } from '../lib/sound'
import { Icon } from './Icon'
import { Mascot } from './Mascot'

interface Props {
  /** Where the player goes after quitting. */
  to: string
  /** What quitting means for this round. */
  note: string
  /** Read aloud when the popup opens, for children who cannot read. */
  spoken?: string
}

export function Quit({ to, note, spoken }: Props) {
  const popup = useRef<HTMLDialogElement>(null)
  const open = () => {
    popup.current?.showModal()
    if (spoken) say(spoken)
  }
  return (
    <>
      <button className="icon" onClick={open} aria-label="Quit" title="Quit">
        <Icon name="close" />
      </button>
      <dialog ref={popup} className="popup" aria-labelledby="quit-title">
        <Mascot size={96} mood="sad" />
        <h2 id="quit-title">Are you sure you want to quit?</h2>
        <p>{note}</p>
        <button className="primary" autoFocus onClick={() => popup.current?.close()}><Icon name="play" /> Keep playing</button>
        <button className="second" onClick={() => navigate(to)}><Icon name="close" /> Yes, quit</button>
      </dialog>
    </>
  )
}

/** Keyboard shortcuts must not answer the question behind an open popup. */
export const popupOpen = () => document.querySelector('dialog[open]') !== null
