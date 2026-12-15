import { useEffect, useState } from 'react'
import { useUrlParam } from '@/ui'
import { searchRows } from '../lookupApi'
import {
  decodeSteps,
  encodeSteps,
  isComplete,
  toStep,
  withBlank,
  type DraftStep,
  type LookupMatch,
  type SearchMode,
  type SearchStep,
} from './rowSearch'

/** how long after the last change the search goes out */
const WAIT_MS = 300

type Answer = { query: string; matches: LookupMatch[]; error: string | null }

/** Asks a moment after each change; an answer to an older question is dropped. `query` '': nothing is asked. */
function useAnswer(query: string): Answer | null {
  const [answer, setAnswer] = useState<Answer | null>(null)
  useEffect(() => {
    if (query === '') {
      return
    }
    let live = true
    const take = (next: Omit<Answer, 'query'>) => live && setAnswer({ query, ...next })
    const timer = window.setTimeout(() => {
      const { steps, mode } = JSON.parse(query) as { steps: SearchStep[]; mode: SearchMode }
      searchRows(steps, mode)
        .then((matches) => take({ matches, error: null }))
        .catch((failed: unknown) =>
          take({ matches: [], error: failed instanceof Error ? failed.message : String(failed) }),
        )
    }, WAIT_MS)
    return () => {
      live = false
      window.clearTimeout(timer)
    }
  }, [query])
  return query === '' ? null : answer
}

/** The row search: its steps (?steps) and how they follow each other (?follow) in the address, and its matches. */
export function useRowSearch(known: (character: number) => boolean, version: number) {
  const [text, setText] = useUrlParam<string>('steps', '')
  const [mode, setMode] = useUrlParam<SearchMode>('follow', 'adjacent', ['adjacent', 'ordered'])
  const [steps, setSteps] = useState<DraftStep[]>(() => withBlank(decodeSteps(text, known)))
  const write = (next: DraftStep[]) => {
    const kept = withBlank(next)
    setSteps(kept)
    setText(encodeSteps(kept))
  }
  const complete = steps.filter(isComplete)
  // `version`: the list was loaded again, so the search is asked again too
  const query = complete.length === 0 ? '' : JSON.stringify({ steps: complete.map(toStep), mode, version })
  const answer = useAnswer(query)
  return {
    steps,
    update: (next: DraftStep) => write(steps.map((step) => (step.key === next.key ? next : step))),
    remove: (key: number) => write(steps.filter((step) => step.key !== key)),
    mode,
    setMode,
    count: complete.length,
    /** null: nothing asked or nothing answered yet; the last matches stay while a new answer is on its way */
    matches: answer?.matches ?? null,
    error: answer?.error ?? null,
    loading: query !== '' && answer?.query !== query,
  }
}
