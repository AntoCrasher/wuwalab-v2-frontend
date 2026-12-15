import { useState } from 'react'
import { holds } from '@/lib/account'
import { requestVerification } from '@/lib/verification'
import {
  Button,
  toastError,
  toastSuccess,
  useSession,
  useVerdicts,
  VerdictButtons,
  VerificationBadge,
} from '@/ui'
import type { SavedRotation } from '../save/useSavedRotation'
import { SettingRow } from './SettingRow'
import { statusLine, whyNoRequest } from './verificationStatus'

/** Asks for a check, saving unsaved details first. */
function RequestButton({ rotation }: { rotation: SavedRotation }) {
  const [busy, setBusy] = useState(false)
  const why = whyNoRequest(rotation)
  const request = async () => {
    setBusy(true)
    try {
      const id = await rotation.ready()
      if (id !== null) {
        rotation.setVerification(await requestVerification(id))
        toastSuccess('Verification requested')
      }
    } catch (failed) {
      toastError('Could not request verification', failed)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Button
      size="sm"
      label="Request verification"
      {...(why === null ? {} : { tooltip: why })}
      isDisabled={why !== null || busy || rotation.saving}
      onClick={() => void request()}
    />
  )
}

/** The moderators' row: a verdict on the published copy, from the editor. */
function ModeratorRow({ rotation, id }: { rotation: SavedRotation; id: number }) {
  const { verification, state, saved, setVerification } = rotation
  const verdicts = useVerdicts((_, given) => given !== null && setVerification(given))
  if (state === null || (state === 'draft' && verification.state !== 'declined')) {
    return null
  }
  return (
    <SettingRow
      name="Moderator"
      hint="Judge the published rotation. A decline stops new requests until lifted."
    >
      <span className="side-verdicts">
        <VerdictButtons
          rotation={{ id, seen: saved }}
          verification={verification.state}
          published={state}
          verdicts={verdicts}
        />
      </span>
      {verdicts.dialog}
    </SettingRow>
  )
}

/** v1's Verification block: where the saved rotation stands, the request, and a moderator's verdicts. */
export function VerificationSection({ rotation }: { rotation: SavedRotation }) {
  const moderator = holds(useSession().user, 'moderator')
  const { id, loaded, access, verification } = rotation
  if (id === null || !loaded || access?.edit !== true) {
    return null
  }
  return (
    <section className="side-settings-group side-verification">
      <h3 className="side-settings-head">Verification</h3>
      <SettingRow name={<VerificationBadge state={verification.state} />} hint={statusLine(rotation)}>
        {verification.state === 'none' && <RequestButton rotation={rotation} />}
      </SettingRow>
      {moderator && <ModeratorRow rotation={rotation} id={id} />}
    </section>
  )
}
