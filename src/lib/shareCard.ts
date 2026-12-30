import { GAME_NAME, MODE_NAMES } from '../config'
import type { RoundResult } from '../game/types'

const SIZE = 1080

/** Draws the result card. Gives null when the browser cannot make the image. */
export async function drawCard({ mode, iqStyle, points, answers }: RoundResult): Promise<Blob | null> {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const c = canvas.getContext('2d')
  if (!c) return null

  c.fillStyle = '#11202a'
  c.fillRect(0, 0, SIZE, SIZE)
  c.textAlign = 'center'
  const write = (text: string, y: number, size: number, colour: string, weight = 700) => {
    c.font = `${weight} ${size}px ui-rounded, "SF Pro Rounded", system-ui, "Segoe UI", Roboto, sans-serif`
    c.fillStyle = colour
    c.fillText(text, SIZE / 2, y)
  }

  const mascot = new Image()
  mascot.src = '/favicon.svg'
  await mascot.decode().then(() => c.drawImage(mascot, SIZE / 2 - 140, 130, 280, 280), () => {})

  const right = answers.filter((a) => a.outcome === 'correct').length
  write(GAME_NAME, 100, 56, '#eef6f3', 800)
  write(String(iqStyle), 625, 230, '#ffb81c', 800)
  write('IQ-style score', 690, 46, '#eef6f3')
  write(`${MODE_NAMES[mode]}: ${points.toLocaleString()} points, ${right} of ${answers.length} right`, 765, 42, '#a9bfc6', 500)
  answers.forEach((a, i) => {
    c.beginPath()
    c.arc(SIZE / 2 + (i - (answers.length - 1) / 2) * 56, 825, 17, 0, 2 * Math.PI)
    c.lineWidth = 5
    c.strokeStyle = c.fillStyle = a.outcome === 'correct' ? '#4fd1c1' : '#4c606b'
    c.stroke()
    if (a.outcome === 'correct') c.fill()
  })
  write('Can you beat me?', 935, 72, '#eef6f3', 800)
  write(location.host, 990, 36, '#4fd1c1')
  write('Just for fun. Not a clinical IQ measurement.', 1042, 28, '#a9bfc6', 500)

  return new Promise((done) => canvas.toBlob(done, 'image/png'))
}
