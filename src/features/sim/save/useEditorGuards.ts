import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router-dom'
import { confirmDialog } from '@/ui'
import type { SavedRotation } from './useSavedRotation'

/** Whether the rotation can be saved now: it has unsaved changes and no save or load in flight. */
export function canSave(rotation: SavedRotation): boolean {
  return rotation.dirty && !rotation.saving && !rotation.loading
}

/**
 * v1's editor guards: Ctrl+S (or Cmd+S) saves, by the physical key too so it works with Caps Lock or another layout;
 * leaving with unsaved changes asks first (the nav, Back, the browser's back and forward), and reloading or closing
 * the tab gets the browser's own warning. A save's own move to the new address (a replace) is never stopped.
 */
export function useEditorGuards(rotation: SavedRotation) {
  const latest = useRef(rotation)
  useEffect(() => {
    latest.current = rotation
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const s = event.key.toLowerCase() === 's' || event.code === 'KeyS'
      if ((event.ctrlKey || event.metaKey) && !event.altKey && s) {
        event.preventDefault()
        if (canSave(latest.current)) {
          latest.current.save()
        }
      }
    }
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (latest.current.dirty) {
        event.preventDefault()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('beforeunload', onBeforeUnload)
    }
  }, [])

  const blocker = useBlocker(
    ({ currentLocation, nextLocation, historyAction }) =>
      latest.current.dirty &&
      historyAction !== 'REPLACE' &&
      currentLocation.pathname !== nextLocation.pathname,
  )
  useEffect(() => {
    if (blocker.state !== 'blocked') {
      return
    }
    void confirmDialog({
      title: 'Leave the editor?',
      message: 'You have unsaved changes. Leaving now discards them.',
      confirmLabel: 'Leave',
      danger: true,
    }).then((leave) => (leave ? blocker.proceed() : blocker.reset()))
  }, [blocker])
}
