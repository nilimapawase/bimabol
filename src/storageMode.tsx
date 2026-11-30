import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { checkServerStore } from './db/database'

const StorageModeContext = createContext(false)

export function StorageModeProvider({ children }: { children: ReactNode }) {
  const [serverStore, setServerStore] = useState(false)
  useEffect(() => {
    let cancelled = false
    let attempt = 0
  const tick = () => {
      void checkServerStore().then((ok) => {
        if (cancelled) return
        if (ok) setServerStore(true)
        else if (attempt < 8) {
          attempt += 1
          window.setTimeout(tick, 400)
        }
      })
    }
    tick()
    return () => {
      cancelled = true
    }
  }, [])
  return (
    <StorageModeContext.Provider value={serverStore}>{children}</StorageModeContext.Provider>
  )
}

export function useServerStore(): boolean {
  return useContext(StorageModeContext)
}