import { useStatusLogs } from '../statusLogs'
import type { RowStatus } from './RowStatuses'
import { StatusRow } from './StatusRow'

/** The lines that are one row: a status's damage of one kind and one trigger landing on one frame (Glacio Bite's, a stack each). */
function grouped(lines: RowStatus[]): RowStatus[][] {
  const groups = new Map<string, RowStatus[]>()
  for (const line of lines) {
    const { event, hit } = line
    const key = `${event.frame} ${event.status} ${event.kind} ${String(hit?.dmg?.trigger ?? 0)}`
    groups.set(key, [...(groups.get(key) ?? []), line])
  }
  return [...groups.values()]
}

/**
 * The status rows under an action: its ticks while the NS Breakdown tab's Tick logs is on, its detonations while
 * Detonation logs is. Those of one frame are one row.
 */
export function StatusRows({ lines }: { lines: RowStatus[] }) {
  const logs = useStatusLogs()
  const shown = lines.filter(
    (line) =>
      (line.event.kind === 'tick' && logs.ticks) || (line.event.kind === 'detonate' && logs.detonations),
  )
  return grouped(shown).map((group, index) => (
    <StatusRow key={`${group[0]?.event.frame} ${index}`} lines={group} />
  ))
}
