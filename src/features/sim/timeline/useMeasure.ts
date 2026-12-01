import { useEffect, useState } from 'react'

/** A measured stretch of the timeline, in 60 fps frames: where the drag began and where it is (either may be first). */
export type Measure = { from: number; to: number }

/**
 * The timeline's measurement (Ctrl + drag): kept after the button is let go, until Esc, a click anywhere, or a new one
 * (a Ctrl + press on the timeline starts that itself).
 */
export function useMeasure() {
  const [measure, setMeasure] = useState<Measure | null>(null)
  const held = measure !== null
  useEffect(() => {
    if (!held) {
      return
    }
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMeasure(null)
      }
    }
    const press = (event: MouseEvent) => {
      if (!event.ctrlKey) {
        setMeasure(null)
      }
    }
    window.addEventListener('keydown', key)
    window.addEventListener('mousedown', press)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('mousedown', press)
    }
  }, [held])
  return { measure, setMeasure }
}
