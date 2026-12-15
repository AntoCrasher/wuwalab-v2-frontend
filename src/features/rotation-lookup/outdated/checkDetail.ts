import type { CopyName } from './findings'

export type Pair<Value> = { before: Value; after: Value }

type Figures = { totalDamage: number; dps: number; durationFrames: number; loopDps: number | null }
type RowFigures = { damage: number; atFrame: number; lengthFrames: number }

export type ChangedRow = Pair<RowFigures | null> & {
  /** the sim's row number */
  row: number
  character: number
  name: string
  /** its own timing changed, rather than being carried along by the rows before it */
  moved: boolean
}

/** What a check found on a copy, as `/api/admin/lookup/rotations/{id}/check` answers it. */
export type CheckDetail = {
  at: string
  /** null: nothing was stored */
  before: Figures | null
  after: Figures
  builds: {
    kind: 'avg' | 'high'
    before: { totalDamage: number; dps: number } | null
    after: { totalDamage: number; dps: number }
  }[]
  /** `character` null: the damage nobody cast */
  members: (Pair<number> & { character: number | null })[]
  rows: ChangedRow[]
  rowCount: number
}

export type RotationCheck = { id: number; copies: Partial<Record<CopyName, CheckDetail>> }

/** What a row lost or gained; one only a side reached counts whole. */
export const rowChange = ({ before, after }: ChangedRow): number =>
  (after?.damage ?? 0) - (before?.damage ?? 0)

/** The rows by the size of their change; the ones that only moved last, in row order. */
export const biggestFirst = (rows: ChangedRow[]): ChangedRow[] =>
  [...rows].sort((a, b) => Math.abs(rowChange(b)) - Math.abs(rowChange(a)) || a.row - b.row)
