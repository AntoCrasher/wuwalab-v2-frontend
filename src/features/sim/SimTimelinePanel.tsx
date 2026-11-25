import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { labelWidth as measureLabels } from '@/lib/simDraw'
import { lanes as layLanes, lanesHeight, type LaneOptions } from '@/lib/simLayout'
import { SIXTY, type SimTimeline } from '@/lib/simTypes'
import { pickedRow } from '@/lib/simPick'
import { HoverCard } from './HoverCard'
import { LabelColumn } from './LabelColumn'
import { TimelineTile, type TileScene } from './TimelineTile'
import { usePalette } from './usePalette'
import { useTimelinePointer, type Cursor, type Hover } from './useTimelinePointer'
import { useTimelineTiles } from './useTimelineTiles'

type Props = {
  timeline: SimTimeline
  character: { label: string; color: string }
  options: LaneOptions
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

export function SimTimelinePanel({ timeline, character, options, zoom }: Props) {
  const [hover, setHover] = useState<Hover | null>(null)
  const [cursor, setCursor] = useState<Cursor | null>(null)
  const lanes = useMemo(
    () => layLanes(timeline, options, character.label),
    [timeline, options, character.label],
  )
  const colors = usePalette(character.color)
  const labelWidth = useMemo(() => measureLabels(lanes), [lanes])
  const height = lanesHeight(lanes)
  const hoverRow = pickedRow(hover?.picked)
  const scene: TileScene = useMemo(
    () => ({ timeline, lanes, zoom: zoom.value, colors, focus: { hoverRow }, height }),
    [timeline, lanes, zoom.value, colors, hoverRow, height],
  )
  const strip = useTimelineTiles({
    runWidth: timeline.end * zoom.value,
    labelWidth,
    zoom: zoom.value,
    setZoom: zoom.set,
  })
  const pointer = useTimelinePointer({
    timeline,
    lanes,
    view: strip.view,
    panBy: strip.panBy,
    onHover: setHover,
    onCursor: setCursor,
  })

  return (
    <div {...pointer}>
      <LabelColumn lanes={lanes} width={labelWidth} height={height} colors={colors} />
      <div className="sim-viewport" ref={strip.viewport} style={{ height }}>
        <div className="sim-strip" ref={strip.strip} style={{ width: strip.stripWidth, height }}>
          {tiles(strip.range).map((index) => (
            <TimelineTile key={index} index={index} scene={scene} />
          ))}
        </div>
      </div>
      {cursor !== null && <TimelineCursor cursor={cursor} height={height} label={hover === null} />}
      {hover !== null &&
        createPortal(
          <HoverCard picked={hover.picked} character={character} x={hover.x} y={hover.y} />,
          hover.host,
        )}
    </div>
  )
}
