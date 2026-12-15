import { holds } from '@/lib/account'
import { Button, DropdownMenu, UserAvatar, useSession, useSignOut } from '@/ui'

/** v1's AccountMenu, the account corner of the nav: Sign in, or the account's avatar and name opening its menu. */
export function AccountMenu() {
  const { session, user, openSignIn } = useSession()
  const signOut = useSignOut()
  if (session.state === 'loading') {
    return <span className="site-nav-account" />
  }
  if (user === null) {
    return <Button variant="primary" size="sm" label="Sign in" onClick={openSignIn} />
  }

  const items = [
    { label: 'Account settings', href: '/account' },
    ...(holds(user, 'moderator')
      ? [
          { type: 'divider' as const },
          {
            label: <span className="nav-menu-role is-moderator">Verification</span>,
            href: '/moderator/verification',
          },
        ]
      : []),
    ...(holds(user, 'admin')
      ? [{ label: <span className="nav-menu-role is-admin">Admin</span>, href: '/admin' }]
      : []),
    { type: 'divider' as const },
    { label: <span className="nav-menu-role is-signout">Sign out</span>, onClick: signOut },
  ]

  return (
    <DropdownMenu
      items={items}
      placement="below"
      alignment="end"
      menuWidth={200}
      renderTrigger={(props) => (
        <button type="button" className="site-nav-account-trigger" {...props}>
          <UserAvatar avatarUrl={user.avatarUrl} displayName={user.displayName} className="site-nav-avatar" />
          <span className="site-nav-account-name">{user.displayName}</span>
        </button>
      )}
    />
  )
}
