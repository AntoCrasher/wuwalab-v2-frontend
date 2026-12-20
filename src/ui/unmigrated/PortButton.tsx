import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@astryxdesign/core/Button'
import { sendJson } from '@/lib/api'
import { v1RotationPath } from '@/lib/unmigrated'
import { toastError } from '../feedback/toast'

/** Starts an unmigrated v1 rotation in the editor: a rotation under its v1 id with v1's team and info, no rows. */
export function PortButton({ id }: { id: number }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const port = () => {
    setBusy(true)
    sendJson('POST', `${v1RotationPath(id)}/port`)
      .then(() => navigate(`/sim/${id}`))
      .catch((error: unknown) => {
        setBusy(false)
        toastError('Could not start the rotation', error)
      })
  }
  return (
    <Button
      size="sm"
      label="New"
      tooltip="Start it in the editor with v1's team; you enter the rows"
      isLoading={busy}
      onClick={port}
    />
  )
}
