import { useStatusLogs } from '../statusLogs'
import type { RowStatus } from './RowStatuses'
import { StatusRow } from './StatusRow'

/**
 * The status rows under an action: its ticks while the NS Breakdown tab's Tick logs is on, its detonations while
 * Detonation logs is.
 */
export function StatusRows({ lines }: { lines: RowStatus[] }) {
  const logs = useStatusLogs()
  const shown = lines.filter(
    (line) =>
      (line.event.kind === 'tick' && logs.ticks) || (line.event.kind === 'detonate' && logs.detonations),
  )
  return shown.map((line, index) => <StatusRow key={`${line.event.frame} ${index}`} line={line} />)
}
