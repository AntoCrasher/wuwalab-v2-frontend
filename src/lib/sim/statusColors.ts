/** A negative status's colors, by its damage sub-type id: its own from the color admin's Subtype list, its row's fixed. */

/** v1 DamageCalculator PASSIVE_COLORS: the tint of a status row the status dealt on its own (a tick, its limit) */
const ROW: Record<number, string> = {
  1001: '#4a9010',
  1002: '#5070a0',
  1003: '#4a8898',
  1004: '#a05840',
  1005: '#c9a646', // a clean dark gold, where v1's #a08830 went olive on the dark table
  1006: '#8050a0',
  1007: '#8fa6b5',
}

const UNKNOWN = '#8c8f99'

/** The status's color: its term's (`color`), the same on every page. */
export function statusTint(_status: number, color?: string): string {
  return color ?? UNKNOWN
}

/** The color of the status's own row in the table. */
export function statusRowTint(status: number, fallback?: string): string {
  return ROW[status] ?? statusTint(status, fallback)
}
