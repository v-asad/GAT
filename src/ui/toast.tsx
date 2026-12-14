import { useCallback, useState, type ReactNode } from 'react'
import { ToastCtx, type ToastInput } from './toast-context'

interface ToastItem extends ToastInput {
  id: number
}

let seq = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const push = useCallback((t: ToastInput) => {
    const id = ++seq
    setItems((xs) => [...xs.slice(-2), { ...t, id }])
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), t.ms ?? 2600)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div className="toast" key={t.id}>
            {t.xp != null && <span className="toast__xp">+{t.xp}</span>}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
