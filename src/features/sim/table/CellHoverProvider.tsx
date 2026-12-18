import { useState, type ReactNode } from 'react'
import { CellHoverContext, type CellHover } from './cellHover'

function store(): CellHover {
  let hovered: object | null = null
  const listeners = new Set<() => void>()
  const set = (next: object | null) => {
    if (next !== hovered) {
      hovered = next
      listeners.forEach((listener) => listener())
    }
  }
  return {
    hovered: () => hovered,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    enter: (id) => set(id),
    leave: (id) => set(hovered === id ? null : hovered),
  }
}

/** Holds which row cell's hover card is up (`useCellHover`). */
export function CellHoverProvider({ children }: { children: ReactNode }) {
  const [value] = useState(store)
  return <CellHoverContext.Provider value={value}>{children}</CellHoverContext.Provider>
}
