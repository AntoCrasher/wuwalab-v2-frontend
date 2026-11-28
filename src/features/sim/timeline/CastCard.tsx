import type { CSSProperties } from 'react'
import type { SimCast, SimTimeline } from '@/lib/sim/simTypes'
import { CharTooltip } from '@/ui'
import { spanText } from './cardFormat'
import { castLines, castTicks, type Tick } from './castCardLines'
import './castCard.css'

type Props = {
  cast: SimCast
  timeline: SimTimeline
  character: { label: string; color: string }
  x: number
  y: number
}

const percent = (value: number, of: number) =>
  `${(of <= 0 ? 0 : Math.min(1, Math.max(0, value / of))) * 100}%`

/** What played (filled) against the whole animation (faded), with the chain window, EndSkill and priority marked. */
function CastBar({ cast, ticks }: { cast: SimCast; ticks: Tick[] }) {
  const played = cast.end - cast.start
  const span = Math.max(played, cast.naturalEnd - cast.start, ...ticks.map((tick) => tick.to))
  return (
    <div className="cast-card-bar">
      <div className="cast-card-full" style={{ width: percent(cast.naturalEnd - cast.start, span) }} />
      <div className="cast-card-played" style={{ width: percent(played, span) }} />
      {ticks.map((tick, index) => {
        const point = tick.to - tick.from < 0.05
        return (
          <div
            key={`${tick.mark} ${index}`}
            className={`cast-card-tick is-${tick.mark}${point ? ' is-point' : ''}`}
            style={
              {
                left: percent(tick.from, span),
                '--tick-w': point ? '2px' : percent(tick.to - tick.from, span),
              } as CSSProperties
            }
          />
        )
      })}
    </div>
  )
}

/** An ability box's card: its frames from its own start, how it ended in words, and a bar of what played. */
export function CastCard({ cast, timeline, character, x, y }: Props) {
  return (
    <CharTooltip
      character={character}
      title={cast.name}
      aside={<span className="sim-tt-span">{spanText(cast.start, cast.end)}</span>}
      className="sim-tt cast-card"
      style={{ left: x + 14, top: y - 12 }}
    >
      <CastBar cast={cast} ticks={castTicks(cast)} />
      {castLines(timeline, cast).map((line, index) => (
        <div key={`${line.label} ${index}`} className="sim-tt-row">
          <span className="sim-tt-label">
            {line.mark !== null && <span className={`cast-card-swatch is-${line.mark}`} />}
            {line.label}
          </span>
          <span className="sim-tt-value">{line.value}</span>
        </div>
      ))}
    </CharTooltip>
  )
}
