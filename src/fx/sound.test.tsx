import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Settings } from '../screens/Settings'
import { store } from '../core/store'
import { duckBus } from './bus'
import { SONGS } from './sound'
import { SoundFx } from './SoundFx'

const started: number[] = []
class FakeCtx {
  state = 'running'
  currentTime = 0
  destination = {}
  resume() {}
  createOscillator() {
    return {
      type: '',
      frequency: { setValueAtTime: (f: number) => started.push(f) },
      connect: (g: unknown) => g,
      start() {},
      stop() {},
    }
  }
  createGain() {
    return {
      gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect: (d: unknown) => d,
    }
  }
}

afterEach(() => {
  started.length = 0
  vi.unstubAllGlobals()
})

describe('chiptune sounds', () => {
  it('are pure synth note lists (no audio files)', () => {
    for (const notes of Object.values(SONGS)) expect(notes.every((n) => n[0] > 0)).toBe(true)
  })
  it('stay silent by default and play once toggled on in settings', () => {
    vi.stubGlobal('AudioContext', FakeCtx)
    render(
      <>
        <SoundFx />
        <Settings />
      </>,
    )
    act(() => duckBus.emit({ type: 'correct' }))
    expect(started).toEqual([])
    fireEvent.click(screen.getByRole('checkbox', { name: /chiptune/i }))
    expect(store.get().settings.sound).toBe(true)
    started.length = 0
    act(() => duckBus.emit({ type: 'levelup', version: '0.2' }))
    expect(started).toEqual(SONGS.levelup.map((n) => n[0]))
  })
})
