import { createContext, useContext } from 'react'

/** The DMG cell whose hit is open (`cellKey`), which of its hits, and whether a click pinned it. */
export type HitView = { key: string; index: number; locked: boolean }

/**
 * The toolbar's Hit details (v1's hit tracking): on, hovering a DMG cell opens its first hit's breakdown, a click
 * pins it until the next click, and while pinned the wheel goes through the cell's hits.
 */
export type HitDetails = {
  on: boolean
  view: HitView | null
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
