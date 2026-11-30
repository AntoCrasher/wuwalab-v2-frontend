import { useState } from 'react'
import { sendJson } from '@/lib/api'
import type { SimEcho } from '@/lib/sim/simEchoes'
import { GridCheck, toastError } from '@/ui'

/**
 * Whether the echo is switched on. Off, it is hidden as if it were not imported: not on the Echoes page, no page of
 * its own, not in the sim's main echo picker. The admin pages list it either way.
 */
export function EchoEnabled({ echo, onSaved }: { echo: SimEcho; onSaved: (echo: SimEcho) => void }) {
  const [busy, setBusy] = useState(false)
  const set = (enabled: boolean) => {
    setBusy(true)
    sendJson<SimEcho>('PUT', `/api/admin/echoes/${echo.id}/enabled`, { enabled })
      .then(onSaved)
      .catch((failure: unknown) => toastError('Could not save the echo', failure))
      .finally(() => setBusy(false))
  }
  return <GridCheck label={`${echo.name} enabled`} value={echo.enabled} isDisabled={busy} onChange={set} />
}
