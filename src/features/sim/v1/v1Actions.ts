import type { V1Action, V1Cancel } from '@/lib/unmigrated'

/** v1's cancel types under the names v2's tags go by. */
const TAG_TYPES: Record<string, string> = { normal: 'cancel', scancel: 'buffer' }

export function tagOf({ type, label }: V1Cancel): { type: string; label: string | null } {
  return { type: TAG_TYPES[type] ?? type, label: label ?? (type === 'scancel' ? 'SCANCEL' : null) }
}

/** What a row was set to beyond its swap and cancel, in words. */
export function notesOf(action: V1Action): string[] {
  const { introCancel, introCancelFrame, holdFrames, holdUntil } = action
  const at = introCancelFrame === null ? '' : ` at ${introCancelFrame}f`
  return [
    introCancel === null
      ? null
      : `intro ${introCancel.label ?? TAG_TYPES[introCancel.type] ?? introCancel.type}${at}`,
    holdFrames === null ? null : `hold ${holdFrames}f`,
    holdUntil === null ? null : `hold until ${holdUntil.replaceAll('_', ' ')}`,
  ].filter((note) => note !== null)
}
