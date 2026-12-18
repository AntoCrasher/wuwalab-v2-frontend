import { createContext, useContext } from 'react'

/**
 * The color a buff that counted on a holder's hit is marked in: its own (an enemy effect's, a negative status's),
 * else that of the character whose buff it is; undefined: not a team member's, or unknown.
 */
export type BuffColor = (holder: number, buff: number) => string | undefined

export const BuffColorContext = createContext<BuffColor>(() => undefined)

export function useBuffColor(): BuffColor {
  return useContext(BuffColorContext)
}
