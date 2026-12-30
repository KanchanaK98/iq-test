type Note = [hz: number, start: number, seconds: number]

const SOUNDS = {
  right: [[660, 0, 0.1], [880, 0.09, 0.18]],
  wrong: [[220, 0, 0.16], [165, 0.13, 0.24]],
  tick: [[1100, 0, 0.04]],
  show: [[440, 0, 0.07]],
  end: [[523, 0, 0.14], [440, 0.15, 0.25]],
  win: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1047, 0.36, 0.35]],
} satisfies Record<string, Note[]>

let muted = false
let audio: AudioContext | undefined

export function setMuted(value: boolean) {
  muted = value
  if (value) hush()
}

export const hush = () => window.speechSynthesis?.cancel()

/** Reads text aloud with the voice of the device. Without one, the text on screen is still there. */
export function say(text: string) {
  const speech = window.speechSynthesis
  if (muted || !speech) return
  if (speech.speaking || speech.pending) speech.cancel()
  const line = new SpeechSynthesisUtterance(text)
  line.lang = 'en-US'
  // A voice on the device also works offline, and sends nothing over the internet.
  const voice = speech.getVoices().find((v) => v.localService && v.lang.startsWith('en'))
  if (voice) line.voice = voice
  line.rate = 0.9
  line.pitch = 1.2
  speech.speak(line)
}

/** Sounds are generated, so there are no audio files to download. */
export function play(name: keyof typeof SOUNDS) {
  if (muted) return
  try {
    audio ??= new AudioContext()
    // Browsers pause audio until the first tap.
    void audio.resume()
    for (const [hz, start, seconds] of SOUNDS[name]) {
      const at = audio.currentTime + start
      const tone = audio.createOscillator()
      const volume = audio.createGain()
      tone.type = 'triangle'
      tone.frequency.value = hz
      volume.gain.setValueAtTime(0.18, at)
      volume.gain.exponentialRampToValueAtTime(0.001, at + seconds)
      tone.connect(volume).connect(audio.destination)
      tone.start(at)
      tone.stop(at + seconds)
    }
  } catch {
    // No audio support: the game works without sound.
  }
}
