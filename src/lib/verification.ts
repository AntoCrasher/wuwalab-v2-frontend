import { getJson, sendJson } from './api'

export type VerificationState = 'none' | 'requested' | 'verified' | 'declined'

/** How a rotation stands with the moderators (the backend's docs/verification.md); all empty for whoever may not edit it, but verified. */
export type Verification = {
  state: VerificationState
  requestedAt: string | null
  verifiedAt: string | null
  declinedAt: string | null
  /** an earlier published copy of it was verified */
  before: boolean
  /** a decline's reason */
  note: string | null
  /** who verified or declined it */
  by: string | null
}

export const NOT_VERIFIED: Verification = {
  state: 'none',
  requestedAt: null,
  verifiedAt: null,
  declinedAt: null,
  before: false,
  note: null,
  by: null,
}

export type Verdict = 'verify' | 'decline' | 'unverify' | 'undecline'

/** What the moderator looked at: a verify is refused once either has changed. */
export type Seen = { publishedAt: string | null; videoUrl: string | null }

type Answer = { verification: Verification }

export const VERDICT_LABEL: Record<Verdict, string> = {
  verify: 'Verify',
  decline: 'Decline',
  unverify: 'Unverify',
  undecline: 'Undecline',
}

/** The verdicts that can be given now; a decline can be lifted even once the rotation is unpublished. */
export function verdictsFor(verification: VerificationState, isPublished: boolean): Verdict[] {
  if (verification === 'declined') {
    return ['undecline']
  }
  if (!isPublished) {
    return []
  }
  return verification === 'verified' ? ['unverify', 'decline'] : ['verify', 'decline']
}

export const requestVerification = async (id: number): Promise<Verification> =>
  (await sendJson<Answer>('POST', `/api/rotations/${id}/verification`)).verification

export const sendVerdict = async (id: number, verdict: Verdict, body: object): Promise<Verification> =>
  (await sendJson<Answer>('POST', `/api/moderator/verification/${id}/${verdict}`, body)).verification

export const getVerification = <Row>(id: number): Promise<Row> =>
  getJson<Row>(`/api/moderator/verification/${id}`)

export const VERIFICATION_LISTS = '/api/moderator/verification'

export const getVerificationLists = <Lists>(): Promise<Lists> => getJson<Lists>(VERIFICATION_LISTS)
