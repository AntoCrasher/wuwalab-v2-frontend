import { useState } from 'react'
import { sendJson } from '@/lib/api'
import { Button, toastError, toastSuccess } from '@/ui'

/**
 * Runs every echo's frame entries again and stores the results (an echo with no entry gets its default ones first):
 * what the Echoes page shows after an engine change.
 */
export function ResimulateEchoes() {
  const [busy, setBusy] = useState(false)
  const resimulate = () => {
    setBusy(true)
    sendJson<{ simulated: number }>('POST', '/api/admin/echoes/frames/resimulate', {})
      .then((done) => toastSuccess(`Simulated ${done.simulated} echo entries`))
      .catch((failure: unknown) => toastError('Could not simulate the echoes', failure))
      .finally(() => setBusy(false))
  }
  return (
    <div className="echo-frames-all">
      <Button
        variant="ghost"
        size="sm"
        label={busy ? 'Simulating…' : 'Resimulate all frame data'}
        isDisabled={busy}
        onClick={resimulate}
      />
    </div>
  )
}
