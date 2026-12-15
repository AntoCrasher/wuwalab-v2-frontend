import { useEffect, useState } from 'react'
import { Button, ProgressDialog } from '@/ui'

const TOTAL = 23
const STEP_MS = 120

/** A sample job: it counts to its total, then drops the dialog. */
export function ProgressSpecimen() {
  const [done, setDone] = useState<number | null>(null)
  useEffect(() => {
    if (done === null) {
      return undefined
    }
    const timer = window.setTimeout(() => setDone(done >= TOTAL ? null : done + 1), STEP_MS)
    return () => window.clearTimeout(timer)
  }, [done])
  return (
    <>
      <Button size="sm" label="Run a sample job" onClick={() => setDone(0)} />
      {done !== null && (
        <ProgressDialog
          title="Recalculating"
          label={`Rotation ${done} of ${TOTAL}`}
          done={done}
          total={TOTAL}
        />
      )}
    </>
  )
}
