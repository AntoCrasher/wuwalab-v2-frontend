import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { labelWidth as measureLabels } from '@/lib/simDraw'
import { lanes as layLanes, lanesHeight, type LaneOptions } from '@/lib/simLayout'
import type { SimTimeline } from '@/lib/simTypes'
import { HoverCard } from './HoverCard'
import { LabelColumn } from './LabelColumn'
import { TimelineTile, type TileScene } from './TimelineTile'
import { usePalette } from './usePalette'
import { useTimelinePointer, type Hover } from './useTimelinePointer'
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

export function SimTimelinePanel({ timeline, character, options, zoom }: Props) {
  const [hover, setHover] = useState<Hover | null>(null)
  const lanes = useMemo(
    () => layLanes(timeline, options, character.label),
    [timeline, options, character.label],
  )
  const colors = usePalette(character.color)
  const labelWidth = useMemo(() => measureLabels(lanes), [lanes])
  const height = lanesHeight(lanes)
  const hoverRow = hover?.picked.kind === 'cast' ? hover.picked.cast.row : null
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
      {hover !== null &&
        createPortal(
          <HoverCard picked={hover.picked} character={character} x={hover.x} y={hover.y} />,
          hover.host,
        )}
    </div>
  )
}
