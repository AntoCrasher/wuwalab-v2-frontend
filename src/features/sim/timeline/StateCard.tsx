import { createPortal } from 'react-dom'
import { activeAt, isShared, type ActiveBuff } from '@/lib/sim/simBuffNames'
import { sortBuffs, type BuffOrder } from '@/lib/sim/simBuffOrder'
import type { BuffHolder } from '@/lib/sim/simBuffTimeTypes'
import { buffCooldownsAt, cooldownsAt } from '@/lib/sim/simCooldowns'
import { isEnemyEffect } from '@/lib/sim/simEnemyEffects'
import { EnemyStats } from './EnemyHead'
import { StateStatuses } from './StateStatuses'
import { forteAt } from '@/lib/sim/simForte'
import { outroReadyAt, resourcesAt } from '@/lib/sim/simResources'
import { heightAt, heightText } from '@/lib/sim/simHeight'
import { characterStatLines } from '@/lib/sim/simStats'
import type { LaneSlot } from '@/lib/sim/simLayout'
import { SIXTY, type SimTimeline } from '@/lib/sim/simTypes'
import { termNamed } from '@/lib/terms'
import { CharTooltip, Chip, useTerms } from '@/ui'
import { ForteLines } from '../table/ForteCell'
import { StateBuffs } from './StateBuffs'
import { StateCooldowns } from './StateCooldowns'
import { StatLines } from './StatLines'
import { STATE_PAGES, type StateHover, type StatePage } from './useStateCard'
import './stateCard.css'

type Props = {
  hover: StateHover
  slots: LaneSlot[]
  timeline: SimTimeline
  locked: boolean
  page: StatePage
  onPage: (page: StatePage) => void
  /** on: every buff; off: only the ones the buff catalog names */
  allBuffs: boolean
  onAllBuffs: (all: boolean) => void
}

const LABELS: Record<StatePage, string> = {
  self: 'Self',
  team: 'Team',
  enemy: 'Enemy',
  state: 'State',
  stats: 'Stats',
  cooldowns: 'Cooldowns',
}

/** no character's id: a lane that is no one's */
const NO_ONE = -1
const NO_COLOR = '#8c8f99'

type PageProps = Pick<Props, 'hover' | 'slots' | 'timeline' | 'page' | 'allBuffs'>

/**
 * A buffs page: the buffs on at the frame (only the named ones unless All buffs is on), colored by `colorOf`, with
 * who gave each when `showWho`.
 */
function Buffs({
  rows,
  team = [],
  holder,
  hover,
  slots,
  timeline,
  allBuffs,
  colorOf,
  showWho,
}: Omit<PageProps, 'page'> & {
  rows: SimTimeline['buffs']
  /** the team's own buffs, listed after the rows */
  team?: SimTimeline['buffs']
  holder: BuffHolder
  colorOf: (buff: ActiveBuff) => string | undefined
  showWho: boolean
}) {
  const order: BuffOrder = holder === 'enemy' ? 'enemy' : showWho ? 'team' : 'self'
  const ids = slots.flatMap((one) => (one === null ? [] : [one.id]))
  const buffs = [
    ...sortBuffs(activeAt(rows, hover.frame, timeline, holder), order, ids),
    ...sortBuffs(activeAt(team, hover.frame, timeline, 'team'), 'team', ids),
  ].filter((buff) => allBuffs || buff.name !== null)
  return <StateBuffs buffs={buffs} slots={slots} colorOf={colorOf} showWho={showWho} />
}

/** The Enemy page: its stats, negative statuses, the enemy effects in their own colors, then the buffs on it. */
function EnemyPage(props: PageProps & { byGiver: (buff: ActiveBuff) => string | undefined }) {
  const { timeline, hover, byGiver } = props
  return (
    <>
      <EnemyStats timeline={timeline} frame={hover.frame} />
      <StateStatuses timeline={timeline} frame={hover.frame} />
      <div className="sim-state-head">Enemy effects</div>
      <Buffs
        {...props}
        rows={timeline.enemyBuffs.filter(isEnemyEffect)}
        holder="enemy"
        colorOf={(buff) => buff.color ?? undefined}
        showWho
      />
      <div className="sim-state-head">Buffs</div>
      <Buffs
        {...props}
        rows={timeline.enemyBuffs.filter((row) => !isEnemyEffect(row))}
        holder="enemy"
        colorOf={byGiver}
        showWho
      />
    </>
  )
}

/**
 * The page's content at the frame: the character's own buffs, colored by their source (Self); its copies of the
 * team's shared buffs and the team's own buffs, colored by who gave them (Team); the enemy's level, DEF, any
 * resistance off 20%, its negative statuses, the enemy effects in their own colors and the buffs on it, colored by
 * who put them there (Enemy); the forte gauges and the height
 * above the ground (State); its stats with its buffs on them (Stats); the abilities the run puts on cooldown, each
 * with its charges and the time until the next is back (Cooldowns).
 */
function Page(props: PageProps) {
  const { slots, timeline, page } = props
  // a lane that is no one's: no character has this id, so Self is empty and Team is the team's own buffs
  const hover = { ...props.hover, character: props.hover.character ?? NO_ONE }
  const { lists } = useTerms()
  const colorOfCharacter = (id: number) => slots.find((one) => one?.id === id)?.color
  const byGiver = (buff: ActiveBuff) => colorOfCharacter(buff.by)
  if (page === 'self') {
    const own = timeline.buffs.filter((row) => row.character === hover.character && !isShared(row))
    // unnamed buffs keep the character's color; named ones take their source's (the color admin's Buff source list)
    const bySource = (buff: ActiveBuff) =>
      (buff.name === null || buff.source === null
        ? null
        : termNamed(lists, 'buff_source', buff.source)?.color) ?? colorOfCharacter(hover.character)
    return <Buffs {...props} rows={own} holder="character" colorOf={bySource} showWho={false} />
  }
  if (page === 'team') {
    const shared = timeline.buffs.filter((row) => row.character === hover.character && isShared(row))
    return (
      <Buffs
        {...props}
        rows={shared}
        team={timeline.teamBuffs ?? []}
        holder="character"
        colorOf={byGiver}
        showWho
      />
    )
  }
  if (page === 'enemy') {
    return <EnemyPage {...props} byGiver={byGiver} />
  }
  if (page === 'stats') {
    const slot = slots.find((one) => one?.id === hover.character)
    const kit = { element: slot?.element ?? 0, damageTypes: slot?.damageTypes ?? [] }
    const groups = characterStatLines(timeline, hover.character, hover.frame, kit)
    return groups.length === 0 ? <div className="sim-state-empty">—</div> : <StatLines groups={groups} />
  }
  if (page === 'cooldowns') {
    return (
      <StateCooldowns
        cooldowns={cooldownsAt(timeline, hover.character, hover.frame)}
        buffs={buffCooldownsAt(timeline, hover.character, hover.frame)}
      />
    )
  }
  if (props.hover.character === null) {
    return <div className="sim-state-empty">—</div>
  }
  return <State character={props.hover.character} frame={hover.frame} slots={slots} timeline={timeline} />
}

/** The State page: Resonance Energy and Concerto, the forte gauges, the height above the ground. */
function State({
  character,
  frame,
  slots,
  timeline,
}: Pick<PageProps, 'slots' | 'timeline'> & { character: number; frame: number }) {
  const hover = { character, frame }
  const slot = slots.find((one) => one?.id === hover.character) ?? null
  const gauges = forteAt(timeline, hover.character, slot?.forte ?? [], hover.frame)
  const { energy, concerto } = resourcesAt(timeline, hover.character, hover.frame)
  return (
    <>
      <StatLines
        head="Resources"
        groups={[
          [
            ['Energy', (energy / 100).toFixed(2)],
            ['Concerto', (concerto / 100).toFixed(2)],
            ['Outro', outroReadyAt(timeline, hover.character, hover.frame) ? 'Ready' : 'Not ready'],
          ],
        ]}
      />
      <div className="sim-state-head">Forte</div>
      {gauges.length === 0 ? <div className="sim-state-empty">—</div> : <ForteLines gauges={gauges} />}
      <StatLines
        head="Movement"
        groups={[[['Height', heightText(heightAt(timeline, hover.character, hover.frame))]]]}
      />
    </>
  )
}

/** The page tabs. */
function Tabs({ page, onPage }: Pick<Props, 'page' | 'onPage'>) {
  return (
    <div className="sim-state-pages">
      {STATE_PAGES.map((one) => (
        <button
          key={one}
          type="button"
          className={one === page ? 'sim-state-page is-active' : 'sim-state-page'}
          onClick={() => onPage(one)}
        >
          {LABELS[one]}
        </button>
      ))}
    </div>
  )
}

/** the pages that list buffs: the All buffs toggle shows on these */
const BUFF_PAGES: StatePage[] = ['self', 'team', 'enemy']

/** In the header on a buffs page: whether the buffs the catalog has not named show too (it takes a click when locked). */
function AllBuffs({ allBuffs, onAllBuffs }: Pick<Props, 'allBuffs' | 'onAllBuffs'>) {
  return (
    <div className="wl-quiet">
      <Chip
        label="All buffs"
        isOn={allBuffs}
        onToggle={() => onAllBuffs(!allBuffs)}
        tooltip="Show the buffs the buff catalog has not named too"
      />
    </div>
  )
}

/**
 * v1's Shift snapshot card: the character at the frame under the pointer, its page strip, then the page, in the
 * page's portal host so the dock does not clip it. Locked (Space), it stays put, takes clicks and its text selects.
 */
export function StateCard({ hover, slots, timeline, locked, page, onPage, allBuffs, onAllBuffs }: Props) {
  const slot = slots.find((one) => one?.id === hover.character) ?? {
    label: hover.lane.label === '' ? 'No character' : hover.lane.label,
    color: hover.lane.color ?? NO_COLOR,
  }
  const title = `f${Number(hover.frame.toFixed(2))} · ${(hover.frame / SIXTY).toFixed(2)}s`
  return createPortal(
    <CharTooltip
      character={slot}
      title={title}
      className={locked ? 'sim-tt sim-state is-locked' : 'sim-tt sim-state'}
      style={{ left: hover.x + 14, top: hover.y - 12 }}
      {...(BUFF_PAGES.includes(page)
        ? { aside: <AllBuffs allBuffs={allBuffs} onAllBuffs={onAllBuffs} /> }
        : {})}
    >
      <Tabs page={page} onPage={onPage} />
      <div className="sim-state-divider" />
      <Page hover={hover} slots={slots} timeline={timeline} page={page} allBuffs={allBuffs} />
      <div className="sim-state-hint">
        {locked ? 'Locked · Space or Esc to let go · scroll for pages' : 'Space to lock · scroll for pages'}
      </div>
    </CharTooltip>,
    hover.host,
  )
}
