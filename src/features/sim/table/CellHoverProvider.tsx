import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { CellHoverContext } from './cellHover'

/** Holds which row cell's hover card is up (`useCellHover`). */
export function CellHoverProvider({ children }: { children: ReactNode }) {
  const [hovered, setHovered] = useState<object | null>(null)
  const enter = useCallback((id: object) => setHovered(id), [])
  const leave = useCallback((id: object) => setHovered((current) => (current === id ? null : current)), [])
  const value = useMemo(() => ({ hovered, enter, leave }), [hovered, enter, leave])
  return <CellHoverContext.Provider value={value}>{children}</CellHoverContext.Provider>
}
