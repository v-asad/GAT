import { useEffect } from 'react'
import { checkStickers } from '../../core/stickers'
import { store, useStore } from '../../core/store'
import { useToast } from '../../ui'

/** Awards stickers as soon as their rule passes, with a toast for each. */
export function StickerWatcher() {
  const state = useStore((s) => s)
  const toast = useToast()
  useEffect(() => {
    const { state: next, fresh } = checkStickers(state)
    if (!fresh.length) return
    store.replace(next)
    for (const st of fresh) toast({ text: `Sticker unlocked: ${st.name}`, ms: 3500 })
  }, [state, toast])
  return null
}
