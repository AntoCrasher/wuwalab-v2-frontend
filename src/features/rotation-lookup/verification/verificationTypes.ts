import type { Verification } from '@/lib/verification'
import type { ListedRow, Result } from '../lookupTypes'

type Holding = { character: number; sequence: number; refinement: number | null }

/** A rotation on the moderators' lists (`GET /api/moderator/verification`). */
export type VerificationRow = ListedRow & {
  updatedAt: string
  publishedAt: string | null
  publishedResult: Result | null
  videoUrl: string | null
  verification: Verification
  /** what each member holds, in team order */
  members: Holding[]
}

export type VerificationDetail = VerificationRow & {
  /** the set each member's echoes are from: "Custom" for none saved, null without echoes */
  echoSets: { characterId: number; name: string | null }[]
}

export type VerificationTab = 'queue' | 'reverify' | 'edited' | 'verified' | 'declined'

export type VerificationLists = Record<VerificationTab, VerificationRow[]>

type TabFacts = {
  key: VerificationTab
  label: string
  /** the date its list is read by */
  date: string
  empty: string
}

/** v1's tabs in its order. */
export const TABS: readonly TabFacts[] = [
  { key: 'queue', label: 'Queue', date: 'Requested', empty: 'Nothing waiting. The queue is clear.' },
  {
    key: 'reverify',
    label: 'Re-verify',
    date: 'Requested',
    empty: 'No verified rotation has been republished since.',
  },
  {
    key: 'edited',
    label: 'Edited',
    date: 'Edited',
    empty: 'No verified or requested rotation has been edited since publishing.',
  },
  { key: 'verified', label: 'Verified', date: 'Verified', empty: 'Nothing verified yet.' },
  { key: 'declined', label: 'Declined', date: 'Declined', empty: 'Nothing declined.' },
]

export function dateOf(tab: VerificationTab, { verification, updatedAt }: VerificationRow): string | null {
  switch (tab) {
    case 'queue':
    case 'reverify':
      return verification.requestedAt
    case 'edited':
      return updatedAt
    case 'verified':
      return verification.verifiedAt
    case 'declined':
      return verification.declinedAt
  }
}

/** What a verdict on the row judges. */
export const judgedOf = ({ id, publishedAt, videoUrl }: VerificationRow) => ({
  id,
  seen: { publishedAt, videoUrl },
})
