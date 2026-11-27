import { useLayoutEffect, useRef } from 'react'
import { drawLabels, type Palette } from '@/lib/sim/simDraw'
import type { Lane } from '@/lib/sim/simLayout'

type Props = { lanes: Lane[]; width: number; height: number; colors: Palette }

/** The lane names on the left, on their own canvas so a pan never touches them. */
export function LabelColumn({ lanes, width, height, colors }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const ratio = window.devicePixelRatio || 1

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (ctx === undefined || ctx === null || height === 0) {
      return
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    drawLabels(ctx, lanes, width, colors)
  }, [lanes, width, height, colors, ratio])

  return (
    <canvas
      ref={canvas}
      className="sim-labels"
      width={width * ratio}
      height={height * ratio}
      style={{ width, height }}
    />
  )
}
