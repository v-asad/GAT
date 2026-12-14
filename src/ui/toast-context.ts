import { createContext, useContext } from 'react'

export interface ToastInput {
  text: string
  xp?: number
  ms?: number
}

export const ToastCtx = createContext<(t: ToastInput) => void>(() => {})
export const useToast = () => useContext(ToastCtx)
