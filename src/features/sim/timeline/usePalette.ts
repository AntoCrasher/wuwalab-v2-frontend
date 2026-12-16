import { useMemo } from 'react'
import type { Palette } from '@/lib/sim/simDraw'

const TOKENS = {
  bg: 'bg',
  surface: 'surface',
  border: 'border',
  borderLight: 'border-light',
  text: 'text',
  muted: 'text-muted',
  dim: 'text-dim',
  green: 'green',
  yellow: 'yellow',
  red: 'red',
  pink: 'pink',
  cyan: 'cyan',
  landRoll: 'color-cancel-rcc',
  jcc: 'color-cancel-jcc',
  purple: 'purple',
} as const

/** The theme's colors for the canvas, read once per character color (reading styles on every draw is slow). */
export function usePalette(character: string): Palette {
  return useMemo(() => {
    const style = getComputedStyle(document.documentElement)
    const read = (name: string) => style.getPropertyValue(`--${name}`).trim()
    const entries = Object.entries(TOKENS).map(([key, token]) => [key, read(token)])
    return { ...(Object.fromEntries(entries) as Omit<Palette, 'character'>), character }
  }, [character])
}
