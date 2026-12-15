import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getJson } from '@/lib/api'
import type { Me, SessionAnswer } from '@/lib/account'
import { SessionContext, type Session } from './sessionContext'

/** The signed-in account for the whole app, asked once, and whether the sign-in dialog is open. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ state: 'loading' })
  const [signingIn, setSigningIn] = useState(false)

  useEffect(() => {
    let live = true
    getJson<SessionAnswer>('/api/auth/me')
      .then((answer) => live && setSession({ state: 'ready', ...answer }))
      .catch(
        () => live && setSession({ state: 'ready', user: null, auth: { discord: false, devLogin: false } }),
      )
    return () => {
      live = false
    }
  }, [])

  const setUser = useCallback(
    (user: Me | null) => setSession((now) => (now.state === 'ready' ? { ...now, user } : now)),
    [],
  )
  const openSignIn = useCallback(() => setSigningIn(true), [])
  const closeSignIn = useCallback(() => setSigningIn(false), [])
  const value = useMemo(
    () => ({
      session,
      user: session.state === 'ready' ? session.user : null,
      setUser,
      openSignIn,
      signingIn,
      closeSignIn,
    }),
    [session, setUser, openSignIn, signingIn, closeSignIn],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
