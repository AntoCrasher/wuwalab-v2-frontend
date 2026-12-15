import { getJson, sendJson } from '@/lib/api'
import type { LookupRow, LookupTiming } from './lookupTypes'
import type { LookupMatch, SearchMode, SearchStep } from './rows/rowSearch'

const PATH = '/api/admin/lookup'

export const fetchLookup = (): Promise<LookupRow[]> => getJson<LookupRow[]>(`${PATH}/rotations`)

export const searchRows = (steps: SearchStep[], mode: SearchMode): Promise<LookupMatch[]> =>
  sendJson<LookupMatch[]>('POST', `${PATH}/rows`, { steps, mode })

export const checkPath = (id: number): string => `${PATH}/rotations/${id}/check`

export type TimingChange = {
  [Key in keyof LookupTiming]?: LookupTiming[Key] extends number ? number : Partial<LookupTiming[Key]>
}

/** Stores the change on the current copy and runs it again, as the editor's save does. */
export const saveTiming = (
  id: number,
  change: TimingChange,
): Promise<LookupRow & { rowError?: { row: number; message: string } }> =>
  sendJson('PUT', `${PATH}/rotations/${id}/timing`, change)
