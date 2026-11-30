/**
 * Who is waiting on the page's loading cover (`LoadCover`): `first` a load with nothing to show yet, `again` one over
 * a page already shown. One cover serves them all, so the mark stays in one place however many parts of a page load.
 *
 * A `first` wait covers the page from its first frame, so the page never shows half made and is then hidden; the mark
 * comes up on it only once a wait has lasted its quiet moment. An `again` wait shows nothing until then: its page is
 * whole already.
 */
export type CoverKind = 'first' | 'again'

/** What the cover shows: nothing, a blank cover, a cover with the mark, or the mark over the blurred page. */
export type CoverState = null | 'first' | 'first-mark' | 'again-mark'

type Waiter = { kind: CoverKind; marked: boolean }

const waiters = new Set<Waiter>()
const listeners = new Set<() => void>()
let state: CoverState = null

function publish() {
  const all = [...waiters]
  const marked = all.some((waiter) => waiter.marked)
  const next: CoverState = all.some((waiter) => waiter.kind === 'first')
    ? marked
      ? 'first-mark'
      : 'first'
    : marked
      ? 'again-mark'
      : null
  if (next !== state) {
    state = next
    listeners.forEach((listener) => listener())
  }
}

/**
 * Joins the cover's waiters. A wait that joins while the mark is up shows it at once (the next part of a page already
 * loading: no blink between the two); else `mark` puts it up, after the caller's quiet moment. `leave` ends the wait.
 */
export function joinCover(kind: CoverKind): { mark: () => void; leave: () => void } {
  const waiter: Waiter = { kind, marked: state === 'first-mark' || state === 'again-mark' }
  waiters.add(waiter)
  publish()
  return {
    mark: () => {
      waiter.marked = true
      publish()
    },
    leave: () => {
      waiters.delete(waiter)
      publish()
    },
  }
}

export function coverState(): CoverState {
  return state
}

export function watchCover(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
