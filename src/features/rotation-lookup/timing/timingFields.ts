import { DEFAULT_TIMING } from '@/lib/sim/timing'
import type { TimingChange } from '../lookupApi'
import type { LookupRow, LookupTiming } from '../lookupTypes'
import { teamSorters } from '../shared/teamColumns'
import type { Cast } from '../shared/cast'
import type { Sorters } from '../shared/useLookupSort'

export type TimingField = {
  key: string
  label: string
  unit: 'f' | 'ms'
  /** the most the sim's Settings tab takes */
  max: number
  standard: number
  read: (timing: LookupTiming) => number
  change: (value: number) => TimingChange
}

const { swap, cancel, cooldownWindow, reaction, roundTrip } = DEFAULT_TIMING

/** The sim's timing settings, in its Settings tab's order. */
export const TIMING_FIELDS: TimingField[] = [
  {
    key: 'swap',
    label: 'Swap',
    unit: 'f',
    max: 120,
    standard: swap.allowance,
    read: (timing) => timing.swap.allowance,
    change: (allowance) => ({ swap: { allowance } }),
  },
  {
    key: 'minSwap',
    label: 'Min swap',
    unit: 'f',
    max: 120,
    standard: swap.minimum,
    read: (timing) => timing.swap.minimum,
    change: (minimum) => ({ swap: { minimum } }),
  },
  {
    key: 'cancel',
    label: 'Cancel',
    unit: 'f',
    max: 120,
    standard: cancel.allowance,
    read: (timing) => timing.cancel.allowance,
    change: (allowance) => ({ cancel: { allowance } }),
  },
  {
    key: 'minCancel',
    label: 'Min cancel',
    unit: 'f',
    max: 120,
    standard: cancel.minimum,
    read: (timing) => timing.cancel.minimum,
    change: (minimum) => ({ cancel: { minimum } }),
  },
  {
    key: 'cooldown',
    label: 'CD window',
    unit: 'f',
    max: 3600,
    standard: cooldownWindow,
    read: (timing) => timing.cooldownWindow,
    change: (value) => ({ cooldownWindow: value }),
  },
  {
    key: 'reaction',
    label: 'Reaction',
    unit: 'f',
    max: 120,
    standard: reaction,
    read: (timing) => timing.reaction,
    change: (value) => ({ reaction: value }),
  },
  {
    key: 'ping',
    label: 'Ping',
    unit: 'ms',
    max: 1000,
    standard: roundTrip,
    read: (timing) => timing.roundTrip,
    change: (value) => ({ roundTrip: value }),
  },
]

/** The typed numbers that differ, as one change; null: none does. */
export function changesOf(timing: LookupTiming, typed: Record<string, number | null>): TimingChange | null {
  const changes = TIMING_FIELDS.flatMap((field) => {
    const value = typed[field.key] ?? null
    return value === null || value === field.read(timing) ? [] : [field.change(value)]
  })
  if (changes.length === 0) {
    return null
  }
  return changes.reduce((all, one) => ({
    ...all,
    ...one,
    ...(one.swap === undefined ? {} : { swap: { ...all.swap, ...one.swap } }),
    ...(one.cancel === undefined ? {} : { cancel: { ...all.cancel, ...one.cancel } }),
  }))
}

export const isStandard = (row: LookupRow): boolean =>
  TIMING_FIELDS.every((field) => field.read(row.timing) === field.standard)

export const timingSorters = (cast: Cast): Sorters<LookupRow> => ({
  ...teamSorters(cast),
  ...Object.fromEntries(
    TIMING_FIELDS.map((field) => [
      field.key,
      { first: 'desc' as const, value: (row: LookupRow) => field.read(row.timing) },
    ]),
  ),
})
