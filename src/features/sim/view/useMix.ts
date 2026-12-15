import { useEffect, useMemo, useState } from 'react'
import { toastError, useUrlParam } from '@/ui'
import { withEvaluated, type Evaluated } from '../evaluated'
import { getFigures, mixesOf, wearing, type Mix } from './published'
import type { OpenRotation } from './usePublished'

/** Each member's average or high echoes: what the page shows, what it was asked for, and switching one member. */
export type MixSwitch = {
  shown: Mix
  wanted: Mix
  loading: boolean
  /** whether there is another set to switch to */
  available: boolean
  set: (member: number, high: boolean) => void
}

/** v1's useRotationBuild: the mix in the link (`?build=101`); the last one stays on screen until the asked one is here. */
export function useMix({ published, contents, run, mix, figures }: OpenRotation) {
  const mixes = mixesOf(published)
  const [wanted, setWanted] = useUrlParam<Mix>('build', mixes[0] ?? mix, mixes)
  const [loaded, setLoaded] = useState<Record<Mix, Evaluated>>({ [mix]: figures })
  const [shown, setShown] = useState(mix)
  const here = loaded[wanted] !== undefined
  if (here && shown !== wanted) {
    setShown(wanted)
  }
  useEffect(() => {
    if (here) {
      return
    }
    let live = true
    getFigures(published.id, wearing(contents, published, wanted))
      .then((data) => {
        if (live) {
          setLoaded((now) => ({ ...now, [wanted]: data }))
        }
      })
      .catch((error: unknown) => {
        if (live) {
          toastError('Could not load those echoes', error)
          setWanted(shown)
        }
      })
    return () => {
      live = false
    }
  }, [published, contents, wanted, shown, here, setWanted])
  const own = loaded[shown] ?? figures
  const timeline = useMemo(() => withEvaluated(run, own), [run, own])
  const api: MixSwitch = {
    shown,
    wanted,
    loading: !here,
    available: mixes.length > 1,
    set: (member, high) => setWanted(wanted.slice(0, member) + (high ? '1' : '0') + wanted.slice(member + 1)),
  }
  return { mix: api, timeline }
}
