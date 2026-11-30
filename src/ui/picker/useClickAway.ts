import { useEffect, type RefObject } from 'react'

/** A press anywhere outside the box and its card (the box's parent) closes it: the slot picker, the sequence strip. */
export function useClickAway(box: RefObject<HTMLDivElement | null>, onClose: () => void) {
  useEffect(() => {
    const away = (event: MouseEvent) => {
      if (box.current !== null && !box.current.parentElement?.contains(event.target as Node)) {
        onClose()
      }
    }
    window.addEventListener('mousedown', away)
    return () => window.removeEventListener('mousedown', away)
  }, [box, onClose])
}
