import { useCallback, useRef, useState, type RefObject } from 'react'

/** Where the list goes: beside the chip from its right edge, centered on it, in the card's own (unzoomed) layout pixels. */
export type StripAnchor = { left: number; top: number }

const GAP = 4

/**
 * A chip's list (S or R): its ref, where the list hangs while open (null: closed), and toggling and closing it. Whether
 * it is open is the team's (`open`, `onOpen`: one popup at a time). The chip's offsets are from the card's wrap (its
 * positioned parent), so the page's fit-to-width zoom does not move them.
 */
export function useSequenceList(open: boolean, onOpen: (open: boolean) => void) {
  const chip = useRef<HTMLButtonElement>(null)
  const [anchor, setAnchor] = useState<StripAnchor | null>(null)
  const close = useCallback(() => onOpen(false), [onOpen])
  const toggle = () => {
    const at = chip.current
    if (open || at === null) {
      onOpen(false)
      return
    }
    setAnchor({ left: at.offsetLeft + at.offsetWidth + GAP, top: at.offsetTop + at.offsetHeight / 2 })
    onOpen(true)
  }
  return { chip: chip as RefObject<HTMLButtonElement | null>, anchor: open ? anchor : null, toggle, close }
}
