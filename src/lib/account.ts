export type Role = 'ROLE_ADMIN' | 'ROLE_MODERATOR' | 'ROLE_BETA_TESTER' | 'ROLE_USER'

export type Me = {
  id: number
  email: string
  displayName: string
  username: string | null
  avatarUrl: string | null
  roles: Role[]
  hasDiscord: boolean
  calcSettings: Record<string, unknown>
  createdAt: string
  lastLoginAt: string | null
}

export type AuthWays = { discord: boolean; devLogin: boolean }

export type SessionAnswer = { user: Me | null; auth: AuthWays }

/** Who a gated page is for: any signed-in account, or a role. */
export type Need = 'account' | 'moderator' | 'admin'

const NEEDED: Record<Need, Role> = {
  account: 'ROLE_USER',
  moderator: 'ROLE_MODERATOR',
  admin: 'ROLE_ADMIN',
}

/** `roles` from /api/auth/me already holds every role the account has through the hierarchy. */
export function holds(user: Me | null, need: Need): boolean {
  return user !== null && user.roles.includes(NEEDED[need])
}

/** The address that starts a Discord sign-in and comes back to the page it was started from. */
export function discordLoginUrl(next: string): string {
  return `/api/auth/discord?next=${encodeURIComponent(next)}`
}

export const LOGIN_FAILED: Record<string, string> = {
  'no-account': 'There is no WuwaLab account for this Discord account yet.',
  'no-email': 'Your Discord account has no verified email address.',
  cancelled: 'The sign-in was cancelled on Discord.',
  state: 'The sign-in expired; start it again.',
  discord: 'Discord did not answer the sign-in.',
}
