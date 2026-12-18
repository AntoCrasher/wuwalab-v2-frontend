import { createContext, useContext } from 'react'

/**
 * The row cell whose hover card is open (DMG, Forte, any later `useCellCard` column): a card kept open off its cell (a
 * pinned DMG cell) steps aside while another cell's card is up. Read through `subscribe` / `hovered`, so only a cell
 * that keeps a card open redraws when the pointer moves to another.
 */
export type CellHover = {
  hovered: () => object | null
  subscribe: (listener: () => void) => () => void
  enter: (id: object) => void
  leave: (id: object) => void
}

export const CellHoverContext = createContext<CellHover | null>(null)

const NONE: CellHover = {
  hovered: () => null,
  subscribe: () => () => undefined,
  enter: () => undefined,
  leave: () => undefined,
}

/** Outside a provider nothing is shared: no card is ever covered. */
export function useCellHover(): CellHover {
  return useContext(CellHoverContext) ?? NONE
}
