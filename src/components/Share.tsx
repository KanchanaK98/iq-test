import { useEffect, useState } from 'react'
import { GAME_NAME, MODE_NAMES } from '../config'
import { challengePath } from '../game/challenge'
import type { RoundResult } from '../game/types'
import { drawCard } from '../lib/shareCard'

export function Share({ result }: { result: RoundResult }) {
  const [card, setCard] = useState<{ file: File; src: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const url = location.origin + challengePath(result)
  const text = `I got ${result.points.toLocaleString()} points and an IQ-style score of ${result.iqStyle} on ${GAME_NAME} (${MODE_NAMES[result.mode]}). Can you beat me? ${url}`

  // Drawn ahead of time: phones only allow sharing straight after a tap.
  useEffect(() => {
    let src = ''
    let live = true
    drawCard(result).then((blob) => {
      if (!blob || !live) return
      src = URL.createObjectURL(blob)
      setCard({ file: new File([blob], 'noggin-quest.png', { type: 'image/png' }), src })
    })
    return () => {
      live = false
      URL.revokeObjectURL(src)
    }
  }, [result])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      prompt('Copy this link:', url)
    }
  }
  const share = async () => {
    const files = card ? [card.file] : []
    try {
      await navigator.share(files.length && navigator.canShare?.({ files }) ? { files, text } : { text })
    } catch (e) {
      // AbortError only means the player closed the share menu.
      if ((e as Error).name !== 'AbortError') await copy()
    }
  }

  return (
    <section className="card share">
      <h2>Can a friend beat you?</h2>
      <p>They get the same questions and your score to beat.</p>
      {card && <img src={card.src} width="200" height="200" alt={`Result card: IQ-style score ${result.iqStyle}, ${result.points} points`} />}
      <div className="pills">
        {'share' in navigator && <button onClick={share}>Share</button>}
        <button onClick={copy}>{copied ? 'Link copied' : 'Copy link'}</button>
        {card && <a href={card.src} download="noggin-quest.png">Save image</a>}
      </div>
      <span className="sr" role="status">{copied ? 'Link copied' : ''}</span>
    </section>
  )
}
