import { createContext, useContext } from 'react'

/**
 * The row cell whose hover card is open (DMG, Forte, any later `useCellCard` column): a card kept open off its cell (a
 * pinned DMG cell) steps aside while another cell's card is up.
 */
export type CellHover = { hovered: object | null; enter: (id: object) => void; leave: (id: object) => void }

export const CellHoverContext = createContext<CellHover | null>(null)

const NONE: CellHover = { hovered: null, enter: () => undefined, leave: () => undefined }

/** Outside a provider nothing is shared: no card is ever covered. */
export function useCellHover(): CellHover {
  return useContext(CellHoverContext) ?? NONE
}
