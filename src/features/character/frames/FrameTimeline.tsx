import './frameTrack.css'
import type { MouseEvent } from 'react'
import type { JccSpan } from '@/lib/frameHits'
import type { AbilityFrames } from '@/lib/frameTypes'
import { hatchStyle } from '@/lib/hatch'
import { jccPoints, labelled, nearest, pointsOf, totalOf, type TlHover } from './timelinePoints'

/** An extra mark on the track: a frame with its line's kind (a CSS modifier) and label. */
export type TlMark = { frame: number; kind: string; label: string }

type Props = {
  ability: AbilityFrames
  hover: TlHover
  onHover: (hover: TlHover) => void
  marks?: TlMark[] | undefined
  /** the admin pages: the hits' JCC windows */
  jcc?: JccSpan[] | undefined
}

/** The extra marks: a dashed line from the top, its label beside it. */
function ExtraMarks({ marks, pct }: { marks: TlMark[]; pct: (frame: number) => number }) {
  return marks.map((mark, index) => (
    <div
      key={`x${index}`}
      className={`tl-mark tl-mark--${mark.kind}`}
      style={{ left: `${pct(mark.frame)}%` }}
    >
      <span className="tl-mark-lbl">{mark.label}</span>
    </div>
  ))
}

/** Spans as zones on the track: hitlag hatched like the sim, the stops dashed like v1, each labeled once. */
function Zones({
  spans,
  kind,
  label,
  pct,
}: {
  spans: [number, number][]
  kind: string
  label?: string
  pct: (frame: number) => number
}) {
  return spans.map(([start, end], index) => (
    <div
      key={`${kind}${index}`}
      className={`tl-zone tl-zone--${kind}`}
      style={{
        left: `${pct(start)}%`,
        right: `${100 - pct(end)}%`,
        ...(kind === 'hitlag' ? hatchStyle() : {}),
      }}
    >
      {label !== undefined && <span className="tl-marker-lbl">{label}</span>}
    </div>
  ))
}

/** The JCC windows along the bottom, faint where switched off. */
function JccWindows({ windows, pct }: { windows: JccSpan[]; pct: (frame: number) => number }) {
  return windows.map(({ start, end, on }) => (
    <div
      key={start}
      className={on ? 'tl-jcc' : 'tl-jcc is-off'}
      style={{ left: `${pct(start)}%`, width: `${pct(end) - pct(start)}%` }}
    />
  ))
}

/** The marks: chain windows along the bottom, EndSkill's red line, each hit's tick by its MV. */
function Marks({
  ability,
  hover,
  pct,
}: {
  ability: AbilityFrames
  hover: TlHover
  pct: (frame: number) => number
}) {
  const hits = ability.hits ?? []
  const top = Math.max(1, ...hits.map((hit) => hit.mv ?? 0))
  const endSkill = ability.summary?.endSkill
  return (
    <>
      {(ability.summary?.chains ?? []).map(([open, close], index) => (
        <div
          key={`c${index}`}
          className="tl-chain"
          style={{ left: `${pct(open)}%`, right: `${100 - pct(close)}%` }}
        />
      ))}
      {endSkill !== null && endSkill !== undefined && (
        <div className="tl-endskill" style={{ left: `${pct(endSkill)}%` }} />
      )}
      {hits.map((hit, index) => (
        <div
          key={index}
          className={hover?.hitIndex === index ? 'tl-hit tl-hit--on' : 'tl-hit'}
          style={{ left: `${pct(hit.at)}%`, height: `${8 + 30 * ((hit.mv ?? 0) / top)}px` }}
        />
      ))}
    </>
  )
}

/**
 * v1's frame track for an open ability: hits as ticks, the time and motion stops as dashed zones, the sim's hatched
 * hitlag areas, chain windows and EndSkill. The pointer snaps to the nearest mark and lights its hit in the table.
 */
export function FrameTimeline({ ability, hover, onHover, marks = [], jcc = [] }: Props) {
  const total = totalOf(ability)
  const pct = (frame: number) => Math.min(100, Math.max(0, (frame / total) * 100))
  const points = [
    ...pointsOf(ability),
    ...jccPoints(jcc),
    ...marks.map((mark) => ({ frame: mark.frame, hitIndex: null, kind: mark.label })),
  ]
  const hits = ability.hits ?? []
  const shown = labelled(
    hits.map((hit) => hit.at),
    total,
  )
  function move(event: MouseEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const next = nearest(points, event.clientX - box.left, box.width, total)
    if (next?.frame !== hover?.frame || next?.hitIndex !== hover?.hitIndex) {
      onHover(next)
    }
  }
  const summary = ability.summary
  return (
    <div className="tl" onMouseMove={move} onMouseLeave={() => onHover(null)}>
      <div className="tl-axis" />
      <Zones spans={summary?.hitlagSpans ?? []} kind="hitlag" pct={pct} />
      <Zones spans={summary?.timeStops ?? []} kind="ts" label="TS" pct={pct} />
      <Zones spans={summary?.motionStops ?? []} kind="ms" label="MS" pct={pct} />
      <JccWindows windows={jcc} pct={pct} />
      <Marks ability={ability} hover={hover} pct={pct} />
      <ExtraMarks marks={marks} pct={pct} />
      {hits.map((hit, index) =>
        shown[index] === true ? (
          <div key={`l${index}`} className="tl-hit-lbl" style={{ left: `${pct(hit.at)}%` }}>
            {hit.at.toFixed(1)}
          </div>
        ) : null,
      )}
      <div className="tl-lbl" style={{ left: 4 }}>
        0
      </div>
      <div className="tl-lbl" style={{ right: 4 }}>
        {total.toFixed(1)}f
      </div>
      <HoverReadout hover={hover} pct={pct} />
    </div>
  )
}

/** The pointer's mark: a line and its frame (and what it is, unless a hit). */
function HoverReadout({ hover, pct }: { hover: TlHover; pct: (frame: number) => number }) {
  if (hover === null) {
    return null
  }
  return (
    <>
      <div className="tl-hover-line" style={{ left: `${pct(hover.frame)}%` }} />
      <div className="tl-hover-lbl" style={{ left: `${pct(hover.frame)}%` }}>
        {hover.kind === 'hit' ? `${hover.frame.toFixed(1)}f` : `${hover.kind} ${hover.frame.toFixed(1)}f`}
      </div>
    </>
  )
}
