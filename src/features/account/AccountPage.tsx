import { useState } from 'react'
import type { Me } from '@/lib/account'
import { Badge, Button, Tab, TabList, UserAvatar, useSession, useSignOut } from '@/ui'
import { IdentityEditor } from './IdentityEditor'
import './account.css'

/** v1's badgeTone: a badge in one color, its text and a faint wash of it. */
const tone = (color: string) => ({ color, backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)` })

const memberSince = (user: Me) =>
  new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

function Identity({ user }: { user: Me }) {
  const { setUser } = useSession()
  const [editing, setEditing] = useState(false)
  const saved = (next: Me) => {
    setUser(next)
    setEditing(false)
  }
  return (
    <div className={editing ? 'account-identity is-editing' : 'account-identity'}>
      <UserAvatar avatarUrl={user.avatarUrl} displayName={user.displayName} className="account-avatar" />
      {editing ? (
        <IdentityEditor user={user} onSaved={saved} onCancel={() => setEditing(false)} />
      ) : (
        <>
          <div>
            <div className="account-name">{user.displayName}</div>
            {user.username !== null && <div className="account-handle">@{user.username}</div>}
            <div className="account-email">{user.email}</div>
          </div>
          <span className="account-edit">
            <Button size="sm" label="Edit" onClick={() => setEditing(true)} />
          </span>
        </>
      )}
    </div>
  )
}

/** v1's account page (AccountClient): the settings card. Its credits tab, privacy, banner and tagline are not in v2 yet. */
export function AccountPage() {
  const { user } = useSession()
  const signOut = useSignOut()
  if (user === null) {
    throw new Error('The account page without an account')
  }
  return (
    <div className="container account-page">
      <div className="account-tabs">
        <TabList value="settings" onChange={() => {}} size="lg">
          <Tab value="settings" label="Settings" />
        </TabList>
      </div>
      <div className="account-card">
        <Identity key={user.id} user={user} />
        <div className="account-rows">
          <div className="account-row">
            <span className="account-row-label">Member since</span>
            <span className="account-row-value">{memberSince(user)}</span>
          </div>
        </div>
        <div>
          <h2 className="account-section-title">Connected accounts</h2>
          <div className="account-providers">
            <Badge
              label={user.hasDiscord ? 'Discord' : 'Discord - not connected'}
              style={tone(user.hasDiscord ? 'var(--green)' : 'var(--text-dim)')}
            />
          </div>
        </div>
        <div className="account-actions">
          <Button variant="destructive" size="sm" label="Sign out" onClick={signOut} />
        </div>
      </div>
    </div>
  )
}
