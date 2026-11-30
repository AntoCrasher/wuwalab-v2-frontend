import { useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { coverState, watchCover, type CoverKind } from './cover'
import './loading.css'

/**
 * The site's one loading cover, mounted once: the whole page under the nav, the mark in its middle. A first load is
 * covered at once (blank, the mark after its quiet moment); a page already shown is blurred under it. When the wait
 * ends it fades out over the page, keeping the look it had while it does.
 */
export function LoadCover() {
  const state = useSyncExternalStore(watchCover, coverState)
  const [look, setLook] = useState<CoverKind>('first')
  const kind = state === null ? null : state === 'again-mark' ? 'again' : 'first'
  if (kind !== null && kind !== look) {
    setLook(kind)
  }
  const marked = state === 'first-mark' || state === 'again-mark'
  const classes = ['wl-cover', `is-${look}`, state === null ? '' : 'is-on', marked ? 'is-marked' : '']
  return createPortal(
    <div className={classes.filter(Boolean).join(' ')} role="status" aria-hidden={state === null}>
      <span className="wl-cover-mark" />
      <span className="wl-cover-text">Loading</span>
    </div>,
    document.body,
  )
}
