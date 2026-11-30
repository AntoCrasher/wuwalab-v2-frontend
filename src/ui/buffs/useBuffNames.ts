import { useEffect, useSyncExternalStore } from 'react'
import { getJson } from '@/lib/api'
import type { BuffNames } from '@/lib/buffTypes'

const NONE: BuffNames = {}

/**
 * The names as last loaded, kept for the whole visit: a component that mounts later (a hit's details opening) draws
 * with them at once. Read into state by an effect instead, each one showed the bare ids ("Buff 1506300060") for a
 * frame before its names came in.
 */
let names: BuffNames = NONE
/** the fetch under way or done; the buff catalog drops it when it saves (`forgetBuffNames`) */
let shared: Promise<void> | null = null
const listeners = new Set<() => void>()

function load(): void {
  shared ??= getJson<BuffNames>('/api/buffs/names')
    .then((next) => {
      names = next
      listeners.forEach((listener) => listener())
    })
    .catch(() => {
      shared = null
    })
}

function watch(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Asked for as the site opens (`AstryxRoot`), so the names are in before any page needs them. */
export function preloadBuffNames(): void {
  load()
}

/** The next page that shows buffs asks again: a name was just saved or cleared. The old names show until then. */
export function forgetBuffNames(): void {
  shared = null
}

/** The buff catalog's names, effects and stack limits by buff id. */
export function useBuffNames(): BuffNames {
  useEffect(load, [])
  return useSyncExternalStore(watch, () => names)
}
