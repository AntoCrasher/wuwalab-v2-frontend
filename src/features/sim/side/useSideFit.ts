import { useEffect, type RefObject } from 'react'

function setVar(side: HTMLElement, name: string, value: string) {
  if (side.style.getPropertyValue(name) !== value) {
    side.style.setProperty(name, value)
  }
}

/** How far the panel still sits below its stuck place: that much comes off its height, so its end stays in the window. */
function placeSide(side: HTMLElement) {
  const style = getComputedStyle(side)
  const zoom = parseFloat(style.getPropertyValue('--fit-zoom')) || 1
  const stuckTop = parseFloat(style.top) || 0
  const shift = Math.max(0, Math.round(side.getBoundingClientRect().top / zoom - stuckTop))
  setVar(side, '--sim-side-shift', `${shift}px`)
}

/**
 * v1's useStickyOffsets, the side panel's part: it ends above the docked timeline, whatever the dock's height. The
 * dock's height goes on the editor itself (--sim-dock-h), which also keeps that much page under the last row.
 */
export function useSideFit(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const side = ref.current
    const root = side?.closest<HTMLElement>('.sim-editor')
    if (!side || !root) return

    const sync = () => {
      const dock = root.querySelector<HTMLElement>('.sim-dock')
      setVar(root, '--sim-dock-h', `${dock?.offsetHeight ?? 0}px`)
      placeSide(side)
    }
    const sizes = new ResizeObserver(sync)
    const watch = () => {
      sizes.disconnect()
      sizes.observe(root)
      const dock = root.querySelector<HTMLElement>('.sim-dock')
      if (dock) sizes.observe(dock)
    }
    const children = new MutationObserver(watch)
    children.observe(root, { childList: true })
    watch()
    const place = () => placeSide(side)
    window.addEventListener('scroll', place, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      sizes.disconnect()
      children.disconnect()
      window.removeEventListener('scroll', place)
      window.removeEventListener('resize', sync)
    }
  }, [ref])
}
