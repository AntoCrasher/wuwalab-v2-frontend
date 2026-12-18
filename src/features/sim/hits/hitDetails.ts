import { createContext, useContext } from 'react'
import type { SimHit } from '@/lib/sim/simTypes'

/** The DMG cell whose hit is open (`cellKey`), which of its hits, and whether a click pinned it. */
export type HitView = { key: string; index: number; locked: boolean }

/** What the breakdown panel shows: the open cell's hit, which of the cell's hits it is, whose and of what. */
export type ShownHit = {
  key: string
  hit: SimHit
  index: number
  count: number
  character: { label: string; color: string }
  name: string
  locked: boolean
}

/**
 * Hit details (v1's hit tracking, always on here): hovering a DMG cell opens its first hit's breakdown, a click pins
 * it until the next click, and while pinned the wheel goes through the cell's hits. The open hit is read through
 * `subscribe` / `view`, so a move of the pointer redraws the two cells it changes and not every cell of the table.
 */
export type HitDetails = {
  view: () => HitView | null
  /** the open hit's breakdown, as its cell gave it: one panel for the table, redrawn in place as the pointer moves */
  shown: () => ShownHit | null
  show: (shown: ShownHit) => void
  hide: (key: string) => void
  subscribe: (listener: () => void) => () => void
  hover: (key: string) => void
  leave: (key: string) => void
  pin: (key: string) => void
  browse: (key: string, step: number, count: number) => void
  close: () => void
}

export const HitDetailsContext = createContext<HitDetails | null>(null)

export function useHitDetails(): HitDetails {
  const value = useContext(HitDetailsContext)
  if (value === null) {
    throw new Error('useHitDetails needs a HitDetailsProvider')
  }
  return value
}
