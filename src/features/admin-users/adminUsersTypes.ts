import type { Role } from '@/lib/account'

export type UserRow = {
  id: number
  email: string
  displayName: string
  username: string | null
  avatarUrl: string | null
  roles: Role[]
  discordId: string | null
  rotationCount: number
  echoSetCount: number
  createdAt: string
  lastLoginAt: string | null
}

export const BUCKETS = ['all', 'admin', 'moderator', 'beta', 'none'] as const
export type Bucket = (typeof BUCKETS)[number]

export const isBucket = (value: string): value is Bucket => (BUCKETS as readonly string[]).includes(value)

export const BUCKET_LABELS: Record<Bucket, string> = {
  all: 'All',
  admin: 'Admins',
  moderator: 'Moderators',
  beta: 'Beta testers',
  none: 'No role',
}

export type UserPage = {
  rows: UserRow[]
  total: number
  page: number
  pageCount: number
  pageSize: number
  counts: Record<Bucket, number>
}
