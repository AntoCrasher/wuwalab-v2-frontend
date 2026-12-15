import { useEffect } from 'react'

/**
 * v1's `useFitToWidth`: below the design width the whole page is zoomed to fit the window, so a wide page keeps its
 * layout instead of wrapping. The zoom is published as `--fit-zoom` (viewport heights divide by it); both are cleared
 * when the page leaves. Null: the page keeps its own width (a phone's layout).
 */
export function useFitToWidth(designWidth: number | null): void {
  useEffect(() => {
    if (designWidth === null) {
      return
    }
    const root = document.documentElement
    const fit = () => {
      const zoom = Math.min(1, window.innerWidth / designWidth)
      root.style.zoom = zoom < 1 ? String(zoom) : ''
      root.style.setProperty('--fit-zoom', String(zoom))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => {
      window.removeEventListener('resize', fit)
      root.style.zoom = ''
      root.style.removeProperty('--fit-zoom')
    }
  }, [designWidth])
}
