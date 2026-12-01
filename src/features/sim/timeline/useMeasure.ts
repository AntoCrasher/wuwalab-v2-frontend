import { useEffect, useState } from 'react'

/** A measured stretch of the timeline, in 60 fps frames: where the drag began and where it is (either may be first). */
export type Measure = { from: number; to: number }

/**
 * The timeline's measurement (Ctrl + drag): kept after the button is let go, until Esc, a Ctrl + click that measures
 * nothing, or a new one.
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
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [held])
  return { measure, setMeasure }
}
