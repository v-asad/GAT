import { act, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Stickers } from '../screens/stickers/Stickers'
import { StickerWatcher } from '../screens/stickers/StickerWatcher'
import { ToastProvider } from '../ui'
import { checkStickers, STICKERS } from './stickers'
import { defaultState } from './state'
import { store } from './store'

describe('stickers', () => {
  it('has 16 stickers with unique ids and hints', () => {
    expect(STICKERS).toHaveLength(16)
    expect(new Set(STICKERS.map((s) => s.id)).size).toBe(16)
    expect(STICKERS.every((s) => s.hint && s.name)).toBe(true)
  })
  it('unlocks by rule, once', () => {
    const s = { ...defaultState(), bestCombo: 7 }
    const r = checkStickers(s, 5)
    expect(r.fresh.map((x) => x.id)).toEqual(['combo6'])
    expect(checkStickers(r.state).fresh).toEqual([])
  })
  it('toasts on unlock and shows locked hints on the board', () => {
    render(
      <ToastProvider>
        <StickerWatcher />
        <Stickers />
      </ToastProvider>,
    )
    expect(screen.getByText('0 of 16 stickers on your laptop lid.')).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /locked sticker: hit a 6-answer combo/i }),
    ).toBeInTheDocument()
    act(() => store.set((s) => ({ ...s, bestCombo: 6 })))
    expect(screen.getByText(/sticker unlocked: double xp/i)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Sticker: Double XP' })).toBeInTheDocument()
  })
})
