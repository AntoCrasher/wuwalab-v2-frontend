import { useEffect, useState } from 'react'
import { getJson } from '@/lib/api'
import type { BuffNames } from '@/lib/buffTypes'

const NONE: BuffNames = {}

/** One fetch shared by every component on the page; the buff catalog drops it when it saves (`forgetBuffNames`). */
let shared: Promise<BuffNames> | null = null

function load(): Promise<BuffNames> {
  shared ??= getJson<BuffNames>('/api/buffs/names').catch(() => {
    shared = null
    return NONE
  })
  return shared
}

/** The next page that shows buffs asks again: a name was just saved or cleared. */
export function forgetBuffNames(): void {
  shared = null
}

/** The buff catalog's names, effects and stack limits by buff id. */
export function useBuffNames(): BuffNames {
  const [names, setNames] = useState<BuffNames>(NONE)
  useEffect(() => {
    let live = true
    void load().then((next) => live && setNames(next))
    return () => {
      live = false
    }
  }, [])
  return names
}
