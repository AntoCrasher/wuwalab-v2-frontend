import { useEffect, useState } from 'react'
import { RequestError } from '@/lib/api'
import { echoesOnCharacterLanes } from '@/lib/sim/simEchoCasts'
import type { SimTimeline } from '@/lib/sim/simTypes'
import type { Evaluated } from '../evaluated'
import {
  contentsOf,
  getFigures,
  getPublished,
  getRun,
  mixesOf,
  wearing,
  type Contents,
  type Mix,
  type Published,
} from './published'

const NOT_FOUND = 404
const OUTDATED = 409

/** What the page starts on: the contents, the run and the figures of the mix the link asked for. */
export type OpenRotation = {
  published: Published
  contents: Contents
  run: SimTimeline
  mix: Mix
  figures: Evaluated
}

export type Opened =
  | { state: 'loading' }
  | { state: 'missing' }
  | { state: 'outdated' }
  | { state: 'error'; message: string }
  | ({ state: 'ready' } & OpenRotation)

function failed(error: unknown): Opened {
  const status = error instanceof RequestError ? error.status : null
  if (status === NOT_FOUND || status === OUTDATED) {
    return { state: status === NOT_FOUND ? 'missing' : 'outdated' }
  }
  return { state: 'error', message: error instanceof Error ? error.message : String(error) }
}

async function open(id: number): Promise<Opened> {
  const published = await getPublished(id)
  const mixes = mixesOf(published)
  const asked = new URLSearchParams(window.location.search).get('build') ?? ''
  const mix = mixes.includes(asked) ? asked : mixes[0]
  if (!published.timeline || mix === undefined) {
    return { state: 'outdated' }
  }
  const contents = contentsOf(published)
  const [run, figures] = await Promise.all([getRun(id), getFigures(id, wearing(contents, published, mix))])
  return { state: 'ready', published, contents, run: echoesOnCharacterLanes(run), mix, figures }
}

/** A published rotation and its stored run. */
export function usePublished(id: number): Opened {
  const [opened, setOpened] = useState<Opened>({ state: 'loading' })
  useEffect(() => {
    let live = true
    const set = (next: Opened) => {
      if (live) {
        setOpened(next)
      }
    }
    open(id).then(set, (error: unknown) => set(failed(error)))
    return () => {
      live = false
    }
  }, [id])
  return opened
}
