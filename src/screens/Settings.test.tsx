import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { exportState } from '../core/storage'
import { store } from '../core/store'
import { ToastProvider } from '../ui'
import { Settings } from './Settings'

const r = () =>
  render(
    <ToastProvider>
      <Settings />
    </ToastProvider>,
  )

describe('settings', () => {
  it('persists exam date, type and theme', () => {
    r()
    fireEvent.change(screen.getByLabelText('Exam date'), { target: { value: '2026-12-17' } })
    fireEvent.change(screen.getByLabelText('GAT type'), { target: { value: 'B' } })
    fireEvent.change(screen.getByLabelText('Theme'), { target: { value: 'dark' } })
    const saved = JSON.parse(localStorage.getItem('gat.state')!).settings
    expect(saved).toMatchObject({ examDate: '2026-12-17', gatType: 'B', theme: 'dark' })
  })
  it('only saves section weights that add up to 100', () => {
    r()
    fireEvent.change(screen.getByLabelText('Verbal'), { target: { value: '50' } })
    expect(screen.getByText(/total 110%/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /save weights/i })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Analytical'), { target: { value: '10' } })
    fireEvent.click(screen.getByRole('button', { name: /save weights/i }))
    expect(store.get().settings.sections).toEqual({ verbal: 50, quant: 40, analytical: 10 })
  })
  it('switches to NAT, keeps progress and saves weights separately', () => {
    store.set((s) => ({ ...s, xp: 700 }))
    const gat = store.get().settings.sections
    r()
    fireEvent.change(screen.getByLabelText('Exam'), { target: { value: 'nat-ie' } })
    expect(screen.queryByLabelText('GAT type')).toBeNull()
    expect(screen.getByText('Total 90')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Physics'), { target: { value: '15' } })
    expect(screen.getByRole('button', { name: /save weights/i })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Chemistry'), { target: { value: '5' } })
    fireEvent.click(screen.getByRole('button', { name: /save weights/i }))
    const s = store.get()
    expect(s.settings.examSections?.['nat-ie']).toMatchObject({ physics: 15, chemistry: 5 })
    expect(s.settings.sections).toEqual(gat)
    expect(s.xp).toBe(700)
  })
  it('asks before resetting', () => {
    store.set((s) => ({ ...s, xp: 500 }))
    r()
    fireEvent.click(screen.getByRole('button', { name: /reset everything/i }))
    expect(store.get().xp).toBe(500)
    fireEvent.click(screen.getByRole('button', { name: /yes, reset/i }))
    expect(store.get().xp).toBe(0)
  })
  it('imports a backup file', async () => {
    const backup = exportState({ ...store.get(), xp: 1234 })
    r()
    const input = document.querySelector('input[type=file]') as HTMLInputElement
    const file = new File([backup], 'b.json', { type: 'application/json' })
    fireEvent.change(input, { target: { files: [file] } })
    await screen.findByText('Backup imported.')
    expect(store.get().xp).toBe(1234)
  })
})

describe('export', () => {
  it('downloads a JSON backup', () => {
    const blobs: Blob[] = []
    URL.createObjectURL = vi.fn((b: Blob) => {
      blobs.push(b)
      return 'blob:x'
    }) as never
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    r()
    fireEvent.click(screen.getByRole('button', { name: /export json/i }))
    expect(click).toHaveBeenCalled()
    expect(blobs[0].type).toBe('application/json')
    click.mockRestore()
  })
})
