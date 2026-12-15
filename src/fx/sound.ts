/** Chiptune effects synthesised with WebAudio square/triangle waves. No audio files. */
export type Sfx = 'click' | 'coin' | 'wrong' | 'combo' | 'levelup' | 'squash'

type Note = [freq: number, start: number, dur: number, wave?: OscillatorType]

export const SONGS: Record<Sfx, Note[]> = {
  click: [[880, 0, 0.03]],
  coin: [
    [988, 0, 0.06],
    [1319, 0.06, 0.16],
  ],
  wrong: [
    [196, 0, 0.12, 'triangle'],
    [147, 0.12, 0.2, 'triangle'],
  ],
  combo: [
    [523, 0, 0.06],
    [659, 0.06, 0.06],
    [784, 0.12, 0.06],
    [1047, 0.18, 0.14],
  ],
  levelup: [
    [523, 0, 0.1],
    [659, 0.1, 0.1],
    [784, 0.2, 0.1],
    [1047, 0.3, 0.1],
    [784, 0.4, 0.1],
    [1047, 0.5, 0.3],
  ],
  squash: [
    [1568, 0, 0.05],
    [1175, 0.05, 0.05],
    [1568, 0.1, 0.12],
  ],
}

let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!ctx) {
    // "ambient" follows the device ring/silent switch where the browser supports it (Safari).
    const nav = navigator as Navigator & { audioSession?: { type: string } }
    if (nav.audioSession) nav.audioSession.type = 'ambient'
    ctx = new AC()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function play(name: Sfx, volume = 0.08): void {
  if (typeof document !== 'undefined' && document.hidden) return
  const ac = audio()
  if (!ac) return
  const t0 = ac.currentTime
  for (const [f, start, dur, wave = 'square'] of SONGS[name]) {
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = wave
    osc.frequency.setValueAtTime(f, t0 + start)
    gain.gain.setValueAtTime(volume, t0 + start)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur)
    osc.connect(gain).connect(ac.destination)
    osc.start(t0 + start)
    osc.stop(t0 + start + dur + 0.02)
  }
}
