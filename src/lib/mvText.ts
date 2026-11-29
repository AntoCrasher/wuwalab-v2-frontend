/**
 * A hit's motion value as text: its rate in percent, and after it the flat amount a row of the game's flat formula
 * adds (an echo's "48.00%+96"). No rate: a dash.
 */
export function mvText(mv: number | null | undefined, flat?: number | null): string {
  if (mv === null || mv === undefined) {
    return '—'
  }
  const rate = `${mv.toFixed(2)}%`
  return flat === null || flat === undefined || flat === 0 ? rate : `${rate}+${flat}`
}
