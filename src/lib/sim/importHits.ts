import type { RecordedHit, SimHit, SimRow } from './simTypes'

/** The recorded crit hits of imported rows, by `hitsKey` (what follows a row through edits). */
export type RowHits = Record<string, RecordedHit[]>

/** A row's key: its recorded frame and character (an Outro and the Intro after it share the frame). */
function hitsKey(row: SimRow): string | null {
  return row.recorded == null ? null : `${row.recorded}:${row.character}`
}

/** Takes the rows' recorded hits off them (the editor keeps them beside the rows, not in the rows' text). */
export function gatherHits(rows: SimRow[]): { rows: SimRow[]; rowHits: RowHits } {
  const rowHits: RowHits = {}
  const bare = rows.map((row) => {
    const { recordedHits, ...rest } = row
    const key = hitsKey(row)
    if (recordedHits !== undefined && recordedHits.length > 0 && key !== null) {
      rowHits[key] = recordedHits
    }
    return rest
  })
  return { rows: bare, rowHits }
}

/** Puts each row's recorded hits back on it, as a save sends them. */
export function spreadHits(rows: SimRow[], rowHits: RowHits): SimRow[] {
  return rows.map((row) => {
    const key = hitsKey(row)
    const hits = key === null ? undefined : rowHits[key]
    return hits === undefined ? row : { ...row, recordedHits: hits }
  })
}

/** Recorded crit hits against the sim's crit value of the same hits. */
export type CritSums = { hits: number; matched: number; recorded: number; sim: number }

const none = (): CritSums => ({ hits: 0, matched: 0, recorded: 0, sim: 0 })

/**
 * Each character's recorded crit hits against the sim's same hits (same row, same damage id, same place among
 * them) at their crit value; a hit the sim does not play counts in `hits` only.
 */
export function critSums(rows: SimRow[], rowHits: RowHits, hits: SimHit[]): Map<number, CritSums> {
  const played = new Map<string, SimHit[]>()
  hits.forEach((hit) => {
    const key = `${hit.row}:${hit.damage}`
    played.set(key, [...(played.get(key) ?? []), hit])
  })
  played.forEach((list) => list.sort((a, b) => a.at - b.at))
  const out = new Map<number, CritSums>()
  rows.forEach((row, index) => {
    const key = hitsKey(row)
    const recorded = key === null ? [] : (rowHits[key] ?? [])
    const sums = out.get(row.character) ?? none()
    recorded.forEach(([id, nth, damage]) => {
      const crit = played.get(`${index}:${id}`)?.[nth]?.dmg?.crit
      sums.hits += 1
      if (crit !== undefined) {
        sums.matched += 1
        sums.recorded += damage
        sums.sim += crit
      }
    })
    if (recorded.length > 0) {
      out.set(row.character, sums)
    }
  })
  return out
}
