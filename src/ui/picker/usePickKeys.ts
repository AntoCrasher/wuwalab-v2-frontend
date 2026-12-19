import { useEffect, useState, type KeyboardEvent, type RefObject } from 'react'

type Input = {
  /** the picker's box: the active row is kept in view inside it */
  box: RefObject<HTMLElement | null>
  /** the listed rows' ids in order: a change of them (a search) puts the first one that can be picked active */
  ids: number[]
  /** a row that cannot be picked (a character already on the team) is skipped by Enter and by the first pick */
  usable?: (index: number) => boolean
  /** the row picked now: the active one as the list opens */
  current?: number | null
  onPick: (index: number) => void
  onClose: () => void
}

/**
 * A search list's keys: the picked row is active as the list opens, the best match (the first row) after every search,
 * so typing and Enter picks it; the arrows move the active row, Escape closes.
 */
export function usePickKeys({ box, ids, usable, current, onPick, onClose }: Input) {
  const first = Math.max(
    0,
    ids.findIndex((_, index) => usable?.(index) ?? true),
  )
  const listed = ids.join(',')
  const [state, setState] = useState(() => {
    const picked = current == null ? -1 : ids.indexOf(current)
    return { listed, active: picked >= 0 && (usable?.(picked) ?? true) ? picked : first }
  })
  if (state.listed !== listed) {
    setState({ listed, active: first })
  }
  const active = state.listed === listed ? state.active : first
  const setActive = (index: number) => setState({ listed, active: index })

  // after every draw: the active row stays in view as the arrows move it or a search changes the list
  useEffect(() => {
    box.current?.querySelector('.slot-picker-opt.is-active')?.scrollIntoView({ block: 'nearest' })
  })

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (step !== 0) {
      event.preventDefault()
      setActive(Math.min(ids.length - 1, Math.max(0, active + step)))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (active < ids.length && (usable?.(active) ?? true)) {
        onPick(active)
      }
    } else if (event.key === 'Escape') {
      onClose()
    }
  }
  return { active, setActive, onKeyDown }
}
