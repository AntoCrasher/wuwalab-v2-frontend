import { useCallback, useRef, useState, type RefObject } from 'react'

/** Where the list goes: beside the chip from its right edge, centered on it, in the card's own (unzoomed) layout pixels. */
export type StripAnchor = { left: number; top: number }

const GAP = 4

/**
 * The S chip's list: its ref, where the list hangs while open (null: closed), and toggling and closing it. The chip's
 * offsets are from the card's wrap (its positioned parent), so the page's fit-to-width zoom does not move them.
 */
export function useSequenceList() {
  const chip = useRef<HTMLButtonElement>(null)
  const [anchor, setAnchor] = useState<StripAnchor | null>(null)
  const close = useCallback(() => setAnchor(null), [])
  const toggle = () => {
    const at = chip.current
    setAnchor(
      anchor !== null || at === null
        ? null
        : { left: at.offsetLeft + at.offsetWidth + GAP, top: at.offsetTop + at.offsetHeight / 2 },
    )
  }
  return { chip: chip as RefObject<HTMLButtonElement | null>, anchor, toggle, close }
}
