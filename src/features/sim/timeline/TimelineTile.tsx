import { memo, useLayoutEffect, useRef } from 'react'
import { drawTile, type Focus, type Marks, type Palette } from '@/lib/sim/simDraw'
import type { Lane } from '@/lib/sim/simLayout'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { TILE } from './useTimelineTiles'

export type TileScene = {
  timeline: SimTimeline
  lanes: Lane[]
  zoom: number
  colors: Palette
  focus: Focus
  marks: Marks
  height: number
}

/** One drawn slice of the lanes, TILE px wide at its place on the strip; drawn again only when the scene changes. */
export const TimelineTile = memo(function TimelineTile({
  index,
  scene,
}: {
  index: number
  scene: TileScene
}) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (ctx === undefined || ctx === null) {
      return
    }
    const ratio = window.devicePixelRatio || 1
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    const view = { zoom: scene.zoom, scrollX: index * TILE, width: TILE, labelWidth: 0 }
    const { timeline, colors: p, focus, marks } = scene
    drawTile({ ctx, timeline, view, p, focus, marks }, scene.lanes)
  }, [index, scene])

  const ratio = window.devicePixelRatio || 1
  return (
    <canvas
      ref={canvas}
      className="sim-tile"
      width={TILE * ratio}
      height={scene.height * ratio}
      style={{ left: index * TILE, width: TILE, height: scene.height }}
    />
  )
})
