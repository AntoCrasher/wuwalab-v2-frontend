import { createContext, useContext } from 'react'
import type { AuthWays, Me } from '@/lib/account'

export type Session = { state: 'loading' } | { state: 'ready'; user: Me | null; auth: AuthWays }

export type SessionValue = {
  session: Session
  /** the signed-in account, null while loading or signed out */
  user: Me | null
  setUser: (user: Me | null) => void
  openSignIn: () => void
  signingIn: boolean
  closeSignIn: () => void
}

export const SessionContext = createContext<SessionValue | null>(null)

export function useSession(): SessionValue {
  const value = useContext(SessionContext)
  if (value === null) {
    throw new Error('useSession outside SessionProvider')
  }
  return value
}
