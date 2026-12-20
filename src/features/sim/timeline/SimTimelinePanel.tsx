import { type MouseEvent, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { labelWidth as measureLabels, type Marks } from '@/lib/sim/simDraw'
import { lanes as layLanes, lanesHeight, type LaneOptions, type LaneSlot } from '@/lib/sim/simLayout'
import type { Picked } from '@/lib/sim/simPick'
import { SIXTY, type SimTimeline } from '@/lib/sim/simTypes'
import { hitKey, pickedCharacter, pickedRow } from '@/lib/sim/simPick'
import { holds } from '@/lib/account'
import { useSession } from '@/ui'
import { PickedCard } from './PickedCard'
import { LabelColumn } from './LabelColumn'
import { TimelineTile, type TileScene } from './TimelineTile'
import { usePalette } from './usePalette'
import { StateCard } from './StateCard'
import { useStateCard } from './useStateCard'
import { useRowPan, useShownRow } from './shownRow'
import { useTimelinePointer, type Cursor, type Hover } from './useTimelinePointer'
import { useTimelineTiles } from './useTimelineTiles'
import { TimelineMeasure } from './TimelineMeasure'
import { useMeasure } from './useMeasure'

type Props = {
  timeline: SimTimeline
  /** the team's slots, top lane first */
  slots: LaneSlot[]
  options: LaneOptions
  marks: Marks
  zoom: { value: number; set: (zoom: number) => void }
}

function tiles([first, last]: [number, number]): number[] {
  return Array.from({ length: last - first + 1 }, (_, index) => first + index)
}

/** The label's monospace 10px characters (5.5px measured), its padding either side and its gap from the line. */
const LABEL_CHAR = 5.5
const LABEL_PAD = 3
const LABEL_GAP = 3

/**
 * v1's hover cursor (timeline.js): the dashed line on the frame under the pointer; while no card is open, the frame and
 * the time in a box on the ruler (`_formatFrame` with two spaces for the dot), on the line's left near the right edge.
 */
function TimelineCursor({ cursor, height, label }: { cursor: Cursor; height: number; label: boolean }) {
  const text = `f${Number(cursor.frame.toFixed(2))}  ${(cursor.frame / SIXTY).toFixed(2)}s`
  const left = text.length * LABEL_CHAR + 2 * LABEL_PAD + LABEL_GAP > cursor.room
  return (
    <div className="sim-cursor" style={{ left: cursor.x, height }}>
      {label && <span className={left ? 'sim-cursor-label is-left' : 'sim-cursor-label'}>{text}</span>}
    </div>
  )
}

/** The character a hover card is for (a miss in its team: the first slot's). */
function whoseCard(picked: Picked, slots: LaneSlot[]): { label: string; color: string } {
  const filled = slots.filter((slot) => slot !== null)
  const id = pickedCharacter(picked)
  const slot = filled.find((one) => one.id === id) ?? filled[0]
  return slot ?? { label: '', color: '#8c8f99' }
}

/** The hover card, in the page's portal host so the dock's overflow does not clip it. */
function HoverLayer({ hover, slots, timeline }: { hover: Hover; slots: LaneSlot[]; timeline: SimTimeline }) {
  const character = whoseCard(hover.picked, slots)
  return createPortal(
    <PickedCard
      picked={hover.picked}
      timeline={timeline}
      slots={slots}
      character={character}
      x={hover.x}
      y={hover.y}
    />,
    hover.host,
  )
}

type OverlayProps = {
  cursor: Cursor | null
  hover: Hover | null
  card: ReturnType<typeof useStateCard>
  height: number
  slots: LaneSlot[]
  timeline: SimTimeline
  /** a measurement is up: its label has the ruler, the cursor's stays off */
  measuring: boolean
}

/**
 * Over the lanes: the cursor (its label only while no card is open; a locked card's stays on the frame it locked at,
 * moving with the timeline as it pans), then the Shift State card or the hover card.
 */
function Overlays({ cursor, hover, card, height, slots, timeline, measuring }: OverlayProps) {
  const state = card.state
  const line = card.locked ? card.lockedLine() : cursor
  return (
    <>
      {line !== null && (
        <TimelineCursor
          cursor={line}
          height={height}
          label={hover === null && state === null && !measuring}
        />
      )}
      {state !== null ? (
        <StateCard
          hover={state}
          slots={slots}
          timeline={timeline}
          locked={card.locked}
          page={card.page}
          onPage={card.setPage}
          allBuffs={card.allBuffs}
          onAllBuffs={card.setAllBuffs}
        />
      ) : (
        hover !== null && <HoverLayer hover={hover} slots={slots} timeline={timeline} />
      )}
    </>
  )
}

type Handlers = { onMouseMove: (event: MouseEvent<HTMLDivElement>) => void; onMouseLeave: () => void }

/**
 * The stage's pointer handlers with the State card's run after each of them. A move from a portal (the locked card
 * sits in the dock, React bubbles its events here) is the pointer off the timeline: a leave, not a move.
 */
function both<T extends Handlers>(pointer: T, state: Handlers): T {
  const leave = () => {
    pointer.onMouseLeave()
    state.onMouseLeave()
  }
  return {
    ...pointer,
    onMouseMove: (event: MouseEvent<HTMLDivElement>) => {
      if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) {
        leave()
        return
      }
      pointer.onMouseMove(event)
      state.onMouseMove(event)
    },
    onMouseLeave: leave,
  }
}

/** What the lanes highlight: the hovered row and the hits its card counts (a key string, so a move on the same hits keeps it). */
function useFocus(hover: Hover | null, noSwap: boolean, shown: number | null) {
  const hoverRow = pickedRow(hover?.picked) ?? shown
  const picked = hover?.picked
  const hitKeys = picked?.kind === 'hit' ? picked.hits.map(hitKey).join(',') : ''
  return useMemo(
    () => ({ hoverRow, hits: new Set(hitKeys === '' ? [] : hitKeys.split(',')), noSwap }),
    [hoverRow, hitKeys, noSwap],
  )
}

/**
 * The run as drawn and hovered: its land roll and JCC lines only with their toggle on. The JCC windows switched off
 * are for admins alone.
 */
function useShownLines(run: SimTimeline, { landRoll, jcc }: LaneOptions): SimTimeline {
  const admin = holds(useSession().user, 'admin')
  return useMemo(
    () => ({
      ...run,
      landRolls: landRoll ? (run.landRolls ?? []) : [],
      jccWindows: jcc ? (run.jccWindows ?? []).filter((one) => one.on || admin) : [],
    }),
    [run, landRoll, jcc, admin],
  )
}

/** The run's strip of tiles at the zoom. */
function useStrip(timeline: SimTimeline, zoom: Props['zoom'], labelWidth: number) {
  return useTimelineTiles({
    runWidth: timeline.end * zoom.value,
    // a key that went down before the round: the strip starts there
    startWidth: Math.min(0, ...(timeline.inputs ?? []).map((input) => input.down)) * zoom.value,
    labelWidth,
    zoom: zoom.value,
    setZoom: zoom.set,
  })
}

export function SimTimelinePanel({ timeline: run, slots, options, marks, zoom }: Props) {
  const timeline = useShownLines(run, options)
  const [hover, setHover] = useState<Hover | null>(null)
  const [cursor, setCursor] = useState<Cursor | null>(null)
  const held = useMeasure()
  const lanes = useMemo(() => layLanes(timeline, options, slots), [timeline, options, slots])
  const colors = usePalette(slots.find((slot) => slot !== null)?.color ?? '#8c8f99')
  const labelWidth = useMemo(() => measureLabels(lanes), [lanes])
  const height = lanesHeight(lanes)
  const strip = useStrip(timeline, zoom, labelWidth)
  const focus = useFocus(hover, options.noSwap, useShownRow(useRowPan(timeline, strip)))
  const scene: TileScene = useMemo(
    () => ({ timeline, lanes, zoom: zoom.value, colors, focus, marks, height }),
    [timeline, lanes, zoom.value, colors, focus, marks, height],
  )
  const pointer = useTimelinePointer({
    timeline,
    lanes,
    view: strip.view,
    panBy: strip.panBy,
    onHover: setHover,
    onCursor: setCursor,
    onMeasure: held.setMeasure,
  })
  const state = useStateCard({ lanes, view: strip.view, fps: timeline.fps })

  return (
    <div {...both(pointer, state)}>
      <LabelColumn lanes={lanes} width={labelWidth} height={height} colors={colors} />
      <div className="sim-viewport" ref={strip.viewport} style={{ height }}>
        <div className="sim-strip" ref={strip.strip} style={{ width: strip.stripWidth, height }}>
          {tiles(strip.range).map((index) => (
            <TimelineTile key={index} index={index} scene={scene} />
          ))}
          {held.measure !== null && (
            <TimelineMeasure measure={held.measure} zoom={zoom.value} fps={timeline.fps} />
          )}
        </div>
      </div>
      <Overlays
        cursor={cursor}
        hover={hover}
        card={state}
        height={height}
        slots={slots}
        timeline={timeline}
        measuring={held.measure !== null}
      />
    </div>
  )
}
