import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { buffOwners } from '@/lib/sim/buffOwners'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { termNamed } from '@/lib/terms'
import { useBuffNames, useTerms } from '@/ui'
import type { Member } from '../simTeam'
import { hitOwner } from '@/lib/sim/hitDamage'
import { BuffColorContext, type BuffColor } from './buffColors'
import { HitBreakdownPanel } from './HitBreakdownPanel'
import { HitDetailsContext, type HitDetails, type HitView, type ShownHit } from './hitDetails'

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

type Change = (current: HitView | null) => HitView | null

/** The open hit, kept outside React's state: its readers pick what they need of it (`useSyncExternalStore`). */
function store(): HitDetails {
  let view: HitView | null = null
  let shown: ShownHit | null = null
  const listeners = new Set<() => void>()
  const tell = () => listeners.forEach((listener) => listener())
  const set = (change: Change) => {
    const next = change(view)
    if (next !== view) {
      view = next
      listeners.forEach((listener) => listener())
    }
  }
  return {
    view: () => view,
    shown: () => shown,
    show: (next) => {
      shown = next
      tell()
    },
    hide: (key) => {
      if (shown?.key === key) {
        shown = null
        tell()
      }
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    hover: (key) =>
      set((current) =>
        current?.locked === true || current?.key === key ? current : { key, index: 0, locked: false },
      ),
    leave: (key) =>
      set((current) => (current !== null && !current.locked && current.key === key ? null : current)),
    pin: (key) =>
      set((current) =>
        current?.key === key ? { ...current, locked: !current.locked } : { key, index: 0, locked: true },
      ),
    browse: (key, step, count) =>
      set((current) =>
        current?.key === key
          ? { ...current, index: Math.max(0, Math.min(current.index + step, count - 1)) }
          : current,
      ),
    close: () => set(() => null),
  }
}

/** The one breakdown panel, in the body: the open cell's hit, redrawn in place when another cell opens. */
function Panel({ details, team }: { details: HitDetails; team: Member[] }) {
  const shown = useSyncExternalStore(details.subscribe, details.shown)
  if (shown === null) {
    return null
  }
  const { key: _key, ...panel } = shown
  // a response on another character's row is its owner's
  const character = team.find((member) => member.id === hitOwner(shown.hit)) ?? shown.character
  return createPortal(
    <HitBreakdownPanel {...panel} character={character} onClose={details.close} />,
    document.body,
  )
}

type Props = { timeline: SimTimeline | null; team: Member[]; children: ReactNode }

/** Holds the open hit for the table's DMG cells, and whose color each buff in its breakdown takes. */
export function HitDetailsProvider({ timeline, team, children }: Props) {
  const names = useBuffNames()
  const { lists } = useTerms()
  const color: BuffColor = useMemo(() => {
    const owners = buffOwners(timeline)
    const colors = new Map(team.map((member) => [member.id, member.color]))
    return (holder, buff) => {
      // nobody's: an enemy effect in its own color, a negative status (named as its term) in its status's
      const named = names[buff]
      const own =
        named?.color ?? (named === undefined ? null : termNamed(lists, 'damage_subtype', named.name)?.color)
      return own ?? colors.get(owners(holder, buff) ?? -1)
    }
  }, [timeline, team, names, lists])
  const [value] = useState(store)
  const locked = useSyncExternalStore(value.subscribe, () => value.view()?.locked === true)
  useClickOff(locked, value.close)

  return (
    <HitDetailsContext.Provider value={value}>
      <BuffColorContext.Provider value={color}>
        {children}
        <Panel details={value} team={team} />
      </BuffColorContext.Provider>
    </HitDetailsContext.Provider>
  )
}
