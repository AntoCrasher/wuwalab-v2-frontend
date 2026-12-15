import type { ReactNode } from 'react'
import { holds, type Need } from '@/lib/account'
import { Loading } from '../feedback/Loading'
import { StatusPage } from '../feedback/StatusPage'
import { useSession } from './sessionContext'

/** v1's AccessGate: a page for signed-in accounts or a role. Signed out, the way in; signed in without it, why not. */
export function Access({ need, children }: { need: Need; children: ReactNode }) {
  const { session, user, openSignIn } = useSession()
  if (session.state === 'loading') {
    return <Loading />
  }
  if (user === null) {
    return (
      <StatusPage
        mark="401"
        kicker="Sign in required"
        headline="Sign in to continue."
        detail={need === 'account' ? 'This page needs an account.' : `This page is for ${need} accounts.`}
        actions={[{ label: 'Sign in', onClick: openSignIn }]}
      />
    )
  }
  if (!holds(user, need)) {
    return (
      <StatusPage
        mark="403"
        kicker="No access"
        headline="Not for this account."
        detail={`It needs the ${need} role.`}
        actions={[{ label: 'Home', to: '/' }]}
      />
    )
  }
  return children
}
