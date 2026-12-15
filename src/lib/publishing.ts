import { sendJson } from './api'
import type { Verification } from './verification'

/** The backend's `state` (docs/publishing.md): edited is a published rotation whose contents differ from its published copy. */
export type PublishState = 'draft' | 'published' | 'edited'

export type PublishIssue = {
  code: string
  title: string
  message: string
  characterId: number | null
  /** the sim's row numbers; none: not about rows */
  rows: number[]
}

export type RotationRights = { edit: boolean; own: boolean; publish: boolean; unpublish: boolean }

export type PublishedFacts = {
  id: number
  state: PublishState
  publishedAt: string | null
  verification: Verification
}

export type PublishAnswer = {
  published: boolean
  refusals: PublishIssue[]
  warnings: PublishIssue[]
  rotation: PublishedFacts | null
}

export const publishRotation = (id: number, acceptWarnings: boolean): Promise<PublishAnswer> =>
  sendJson<PublishAnswer>('POST', `/api/rotations/${id}/publish`, { acceptWarnings })

export const unpublishRotation = (id: number): Promise<PublishedFacts> =>
  sendJson<PublishedFacts>('DELETE', `/api/rotations/${id}/publish`)
