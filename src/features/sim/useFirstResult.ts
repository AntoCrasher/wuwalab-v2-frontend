import { useState } from 'react'
import { useParams } from 'react-router-dom'
import type { SavedRotation } from './save/useSavedRotation'
import type { useSim } from './useSim'

/**
 * True while the editor has nothing to show for the rotation it was opened on: a saved one still loading, then its
 * first run still out. The page waits behind the loading mark for that, so it never comes up as a table of dashes.
 * Once the editor has been shown it stays: a rotation built from nothing, a run that failed, a row waiting for its
 * ability (no run starts on one) and every later run are drawn over the page as it is.
 */
export function useFirstResult(sim: ReturnType<typeof useSim>, rotation: SavedRotation): boolean {
  const { id } = useParams<{ id?: string }>()
  const [shown, setShown] = useState(false)
  const saved = id !== undefined && /^\d+$/.test(id)
  const opened = !saved || rotation.loaded || rotation.error !== null
  const runs = sim.rows.length > 0 && sim.rows.every((row) => row.ability !== null)
  const waiting = !shown && (!opened || (runs && sim.timeline === null && sim.result.state !== 'error'))
  if (!waiting && !shown) {
    setShown(true)
  }
  return waiting
}
