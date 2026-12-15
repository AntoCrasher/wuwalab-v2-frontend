import type { LookupRow } from '../lookupTypes'

export type ActionKind = 'check' | 'recalculate' | 'publish' | 'republish' | 'unpublish'

type Action = { label: string; effect: string; variant: 'secondary' | 'success' | 'info' | 'destructive' }

export const ACTIONS: Record<ActionKind, Action> = {
  check: {
    label: 'Check',
    effect: 'Runs the rotation again and compares it with its stored result, which stays.',
    variant: 'secondary',
  },
  recalculate: {
    label: 'Recalculate',
    effect: 'Runs the rotation again, its published copy too. A copy that fails keeps its old result.',
    variant: 'success',
  },
  publish: {
    label: 'Publish',
    effect: 'Checks, recalculates and publishes it.',
    variant: 'info',
  },
  republish: {
    label: 'Republish',
    effect: 'Checks, recalculates and publishes it over its published copy.',
    variant: 'info',
  },
  unpublish: {
    label: 'Unpublish',
    effect: 'Removes the published copy. The rotation itself stays as it is.',
    variant: 'destructive',
  },
}

/** What a rotation can do in its state; the viewer's rights decide the rest. */
export const offered = (row: LookupRow): ActionKind[] =>
  row.state === 'draft' ? ['recalculate', 'publish'] : ['recalculate', 'republish', 'unpublish']

/** The bulk buttons' order: unpublishing last. */
export const BULK: ActionKind[] = ['recalculate', 'publish', 'republish', 'unpublish']

export const countText = (count: number): string => `${count} rotation${count === 1 ? '' : 's'}`
