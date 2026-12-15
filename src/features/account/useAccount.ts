import { useEffect, useRef, useState } from 'react'
import type { Me } from '@/lib/account'
import { getJson, sendJson } from '@/lib/api'

type Check = { available: boolean; error: string | null }

const CHECK_DELAY_MS = 350

/** Whether the typed handle is free, asked a moment after the typing stops; the account's own handle needs no asking. */
function useHandleCheck(username: string, own: string) {
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const known = useRef(own)

  useEffect(() => {
    const value = username.trim()
    if (value === known.current) {
      setError(null)
      setChecking(false)
      return
    }
    setChecking(true)
    let stale = false
    const timer = window.setTimeout(() => {
      getJson<Check>(`/api/account/username-check?username=${encodeURIComponent(value)}`)
        .then((check) => {
          if (!stale) {
            known.current = check.available ? value : known.current
            setError(check.available ? null : check.error)
          }
        })
        .catch(() => !stale && setError(null))
        .finally(() => !stale && setChecking(false))
    }, CHECK_DELAY_MS)
    return () => {
      stale = true
      window.clearTimeout(timer)
    }
  }, [username])

  return { checking, error, accept: (handle: string) => void (known.current = handle) }
}

/** v1's useIdentityForm: the display name and the handle, the handle checked as it is typed. */
export function useAccount(user: Me) {
  const [displayName, setDisplayName] = useState(user.displayName)
  const [username, setUsernameRaw] = useState(user.username ?? '')
  const [saving, setSaving] = useState(false)
  const { checking, error, accept } = useHandleCheck(username, user.username ?? '')

  const submit = async (): Promise<Me> => {
    setSaving(true)
    try {
      const body = { displayName: displayName.trim(), username: username.trim() }
      const saved = await sendJson<{ user: Me }>('PUT', '/api/account/identity', body)
      accept(saved.user.username ?? '')
      return saved.user
    } finally {
      setSaving(false)
    }
  }

  return {
    displayName,
    setDisplayName,
    username,
    setUsername: (value: string) => setUsernameRaw(value.toLowerCase()),
    checking,
    error,
    saving,
    dirty: displayName !== user.displayName || username !== (user.username ?? ''),
    ready: displayName.trim() !== '' && username.trim() !== '' && error === null && !checking && !saving,
    submit,
  }
}
