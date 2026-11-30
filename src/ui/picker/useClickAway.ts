import { useEffect, type RefObject } from 'react'

/** A press on another list's opener: one that says it opens a list and is not open itself. */
function onOtherOpener(target: Element): boolean {
  const opener = target.closest('[aria-haspopup]')
  return opener !== null && opener.getAttribute('aria-expanded') !== 'true'
}

/**
 * A press anywhere outside the box and its card (the box's parent) closes it: the slot picker, the sequence strip, an
 * echo's lists. A press inside the card closes it too when it opens another list (the sonata's while the main echo's
 * is open): two lists are never open at once. Its own opener is left alone, so its press closes the list itself.
 */
export function useClickAway(box: RefObject<HTMLDivElement | null>, onClose: () => void) {
  useEffect(() => {
    const away = (event: MouseEvent) => {
      const target = event.target as Element
      if (box.current === null || box.current.contains(target)) {
        return
      }
      if (!box.current.parentElement?.contains(target) || onOtherOpener(target)) {
        onClose()
      }
    }
    window.addEventListener('mousedown', away)
    return () => window.removeEventListener('mousedown', away)
  }, [box, onClose])
}
