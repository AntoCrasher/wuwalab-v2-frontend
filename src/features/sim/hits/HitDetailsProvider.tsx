import { useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { useUrlFlag } from '@/ui'
import { HitDetailsContext, type HitDetails, type HitView } from './hitDetails'

export const HIT_DETAILS_FLAG = 'details'

/** A click anywhere but a DMG cell or the breakdown lets a pinned hit go (v1's click-lock). */
function useClickOff(locked: boolean, close: () => void) {
  useEffect(() => {
    if (!locked) {
      return
    }
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element && event.target.closest('.rot-col-hits, .hit-inspector'))) {
        close()
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [locked, close])
}

function actions(setView: Dispatch<SetStateAction<HitView | null>>) {
  return {
    hover: (key: string) =>
      setView((current) =>
        current?.locked === true || current?.key === key ? current : { key, index: 0, locked: false },
      ),
    leave: (key: string) =>
      setView((current) => (current !== null && !current.locked && current.key === key ? null : current)),
    pin: (key: string) =>
      setView((current) =>
        current?.key === key ? { ...current, locked: !current.locked } : { key, index: 0, locked: true },
      ),
    browse: (key: string, step: number, count: number) =>
      setView((current) =>
        current?.key === key
          ? { ...current, index: Math.max(0, Math.min(current.index + step, count - 1)) }
          : current,
      ),
    close: () => setView(null),
  }
}

/** Holds the open hit for the table's DMG cells; the switch itself is in the address (`details=1`). */
export function HitDetailsProvider({ children }: { children: ReactNode }) {
  const [on] = useUrlFlag(HIT_DETAILS_FLAG)
  const [view, setView] = useState<HitView | null>(null)
  if (!on && view !== null) {
    setView(null)
  }
  const value: HitDetails = useMemo(() => ({ on, view: on ? view : null, ...actions(setView) }), [on, view])
  useClickOff(value.view?.locked === true, value.close)

  return <HitDetailsContext.Provider value={value}>{children}</HitDetailsContext.Provider>
}
