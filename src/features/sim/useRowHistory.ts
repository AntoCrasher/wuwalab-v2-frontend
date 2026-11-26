import { useRef } from 'react'

const LIMIT = 100
/** edits with the same key this close together are one step (a frame number typed digit by digit) */
const MERGE_MS = 800

/**
 * v1's history.js: undo / redo over the rows, as their link text. `record` goes before each change; a change with the
 * same `key` as the one just before, soon after it, joins that step.
 */
export function useRowHistory(current: string, apply: (encoded: string) => void) {
  const past = useRef<string[]>([])
  const future = useRef<string[]>([])
  const last = useRef({ key: '', at: 0 })

  return {
    record(key?: string) {
      const now = Date.now()
      const merge = key !== undefined && key === last.current.key && now - last.current.at < MERGE_MS
      last.current = { key: key ?? '', at: now }
      if (merge) {
        return
      }
      past.current.push(current)
      if (past.current.length > LIMIT) {
        past.current.shift()
      }
      future.current = []
    },
    undo() {
      const previous = past.current.pop()
      if (previous !== undefined) {
        future.current.push(current)
        last.current = { key: '', at: 0 }
        apply(previous)
      }
    },
    redo() {
      const next = future.current.pop()
      if (next !== undefined) {
        past.current.push(current)
        last.current = { key: '', at: 0 }
        apply(next)
      }
    },
  }
}
