/**
 * v1's colors for the negative statuses (Anton, 2026-11-30: use v1's), by the status's damage sub-type id. Not the
 * color admin's Subtype list: a status keeps v1's whatever that list says.
 */

/** v1 sim/colors.js STATUS_COLORS: a status's own color (its element's): marks, names, the breakdown */
const STATUS: Record<number, string> = {
  1001: '#4ade80', // Aero Erosion
  1002: '#c084fc', // Electro Flare
  1003: '#22d3ee', // Glacio Chafe
  1004: '#fb923c', // Fusion Burst
  1005: '#ffd966', // Spectro Frazzle: v2's Spectro gold (Anton: v1's amber read badly)
  1006: '#dd7e6b', // Havoc Bane
  1007: '#22d3ee', // Glacio Bite
}

/** v1 DamageCalculator PASSIVE_COLORS: the tint of a status row the status dealt on its own (a tick, its limit) */
const ROW: Record<number, string> = {
  1001: '#4a9010',
  1002: '#5070a0',
  1003: '#4a8898',
  1004: '#a05840',
  1005: '#c9a646', // a clean dark gold, where v1's #a08830 went olive on the dark table
  1006: '#8050a0',
  1007: '#4a8898',
}

const UNKNOWN = '#8c8f99'

/** The status's color; `fallback` (its term's) for one v1 did not have. */
export function statusTint(status: number, fallback?: string): string {
  return STATUS[status] ?? fallback ?? UNKNOWN
}

/** The color of the status's own row in the table. */
export function statusRowTint(status: number, fallback?: string): string {
  return ROW[status] ?? statusTint(status, fallback)
}
