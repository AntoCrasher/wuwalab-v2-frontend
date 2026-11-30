import { useUrlFlag } from '@/ui'

/**
 * v1's three NS log switches (the NS Breakdown tab's buttons), each in the link and off until pressed: the ticks'
 * rows and the detonations' rows in the table, and the stack log's lines under the rows.
 */
export function useStatusLogs() {
  const [ticks, setTicks] = useUrlFlag('ticklogs')
  const [detonations, setDetonations] = useUrlFlag('detlogs')
  const [stacks, setStacks] = useUrlFlag('stacklogs')
  return { ticks, setTicks, detonations, setDetonations, stacks, setStacks }
}
