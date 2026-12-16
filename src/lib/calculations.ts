import { getJson, sendJson } from './api'
import type { PublishIssue } from './publishing'

/** The backend's calculation queue (its docs/calculations.md): a batch is one kind of job over rotations. */
export type CalculationKind = 'recalculate' | 'publish' | 'check'

type Person = { id: number; displayName: string; username: string | null; avatarUrl: string | null }
type Numbers = { totalDamage: number; dps: number }

export type CalculatedCopy = {
  state: 'same' | 'changed' | 'failed'
  before: Numbers | null
  after: Numbers | null
  message: string | null
  /** the sim's row number the run stopped at */
  row: number | null
}

export type CalculationItem = {
  rotationId: number
  state: 'waiting' | 'running' | 'done' | 'failed' | 'refused' | 'warned' | 'stopped'
  error: string | null
  copies: { current?: CalculatedCopy; published?: CalculatedCopy }
  refusals: PublishIssue[]
  warnings: PublishIssue[]
  notes: PublishIssue[]
  /** how long it took; null: it never ran to its end */
  seconds: number | null
  finishedAt: string | null
}

export type BatchSummary = {
  id: number
  kind: CalculationKind
  requestedBy: Person | null
  createdAt: string
  /** when its first rotation began */
  startedAt: string | null
  finishedAt: string | null
  stopped: boolean
  total: number
  done: number
  failed: number
  running: number
  waiting: number
  etaSeconds: number | null
}

export type CalculationBatch = BatchSummary & { items: CalculationItem[] }

export type CalculationList = { service: { running: boolean }; batches: BatchSummary[] }

/** A copy's error, kept until that copy calculates without one. */
export type CalculationFailure = {
  copy: 'current' | 'published'
  message: string
  /** the sim's row number the run stopped at */
  row: number | null
}

const PATH = '/api/calculations'

export const fetchCalculations = (): Promise<CalculationList> => getJson<CalculationList>(PATH)

export const fetchBatch = (id: number): Promise<CalculationBatch> =>
  getJson<CalculationBatch>(`${PATH}/${id}`)

export const startCalculation = (
  kind: CalculationKind,
  ids: number[],
  acceptWarnings = false,
): Promise<BatchSummary & { already: number }> =>
  sendJson('POST', PATH, kind === 'publish' ? { kind, ids, acceptWarnings } : { kind, ids })

export const stopCalculation = (id: number): Promise<BatchSummary> => sendJson('POST', `${PATH}/${id}/stop`)

/** The time a batch still takes, as a person reads it. */
export function etaText(seconds: number | null): string {
  if (seconds === null) {
    return 'Estimating…'
  }
  if (seconds < 60) {
    return `${Math.max(1, Math.round(seconds))}s left`
  }
  const minutes = Math.round(seconds / 60)
  return minutes < 60 ? `${minutes} min left` : `${Math.floor(minutes / 60)}h ${minutes % 60}min left`
}

/** What went wrong with an item, a line per copy or issue. */
export function problemsOf(item: CalculationItem): { head: string; text: string }[] {
  const copies = [
    { head: 'Current failed', copy: item.copies.current },
    { head: 'Published failed', copy: item.copies.published },
  ].flatMap(({ head, copy }) =>
    copy?.state === 'failed'
      ? [{ head: copy.row === null ? head : `${head} · Row ${copy.row}`, text: copy.message ?? '' }]
      : [],
  )
  const issues = [...item.refusals, ...item.warnings, ...item.notes].map((issue) => ({
    head: issue.title,
    text: issue.message,
  }))
  const own = item.error !== null && copies.length === 0 ? [{ head: 'Failed', text: item.error }] : []
  return [...own, ...copies, ...issues]
}

const COPY_NAMES: Record<CalculationFailure['copy'], string> = {
  current: 'Current copy',
  published: 'Published copy',
}

/** A rotation's errors as one text, for a tooltip. */
export const failuresText = (failures: CalculationFailure[]): string =>
  failureLines(failures)
    .map(({ head, text }) => `${head}: ${text}`)
    .join(' ')

/** A rotation's errors, one entry when both copies stopped at the same one. */
export function failureLines(failures: CalculationFailure[]): { head: string; text: string }[] {
  const [first, second] = failures
  const alike = first !== undefined && first.message === second?.message && first.row === second.row
  return (alike ? [first] : failures).map(({ copy, row, message }) => ({
    head: `${alike ? 'Both copies' : COPY_NAMES[copy]}${row === null ? '' : ` · Row ${row}`}`,
    text: message,
  }))
}
