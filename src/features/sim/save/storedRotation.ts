import type { PublishState, RotationRights } from '@/lib/publishing'
import type { Verification } from '@/lib/verification'
import { paramsOf, type LoadedRotation, type SavedSim } from './savedRotation'
import type { RotationInfo } from './rotationInfo'

/** What was last loaded or saved: its id, info, contents and their link text, and how it stands published. */
export type Stored = {
  id: number
  info: RotationInfo
  sim: SavedSim
  key: string
  state: PublishState
  publishedAt: string | null
  access: RotationRights
  verification: Verification
}

export type Busy = 'loading' | 'saving' | null

export function storedOf(loaded: LoadedRotation): Stored {
  return {
    id: loaded.id,
    info: infoOf(loaded),
    sim: loaded.sim,
    key: paramsOf(loaded.sim).toString(),
    state: loaded.state,
    publishedAt: loaded.publishedAt,
    access: loaded.access,
    verification: loaded.verification,
  }
}

function infoOf(loaded: LoadedRotation): RotationInfo {
  return {
    type: loaded.type ?? '',
    extraInfo: loaded.extraInfo ?? '',
    description: loaded.description ?? '',
    videoUrl: loaded.videoUrl ?? '',
    authors: loaded.authors,
  }
}

export function messageOf(failed: unknown): string {
  return failed instanceof Error ? failed.message : String(failed)
}
