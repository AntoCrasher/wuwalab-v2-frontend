import type { SimCast, SimTimeline } from '@/lib/sim/simTypes'

/** Concerto's most, in hundredths (the engine's `Resources::CONCERTO_MAX`) */
const CONCERTO_MAX = 10000

/** The character's Energy and Concerto (hundredths) just before the row's cast ends, null with no cast. */
function resourcesAt(
  timeline: SimTimeline | null,
  character: number,
  casts: SimCast[],
): [number, number] | null {
  const end = casts.at(-1)?.end
  if (timeline === null || end === undefined) {
    return null
  }
  let held: [number, number] = [0, 0]
  for (const entry of timeline.resources ?? []) {
    if (entry.character === character && entry.at <= end - 1e-3) {
      held = [entry.energy, entry.concerto]
    }
  }
  return held
}

/** The row's Concerto (in the v1 orange at 100) and Energy, as the game shows them: hundredths, two decimals. */
export function ResourceCells({
  timeline,
  character,
  casts,
}: {
  timeline: SimTimeline | null
  character: number
  casts: SimCast[]
}) {
  const held = resourcesAt(timeline, character, casts)
  if (held === null) {
    return (
      <>
        <div className="rot-td rot-col-concerto dim">—</div>
        <div className="rot-td rot-col-energy dim">—</div>
      </>
    )
  }
  const [energy, concerto] = held
  return (
    <>
      <div
        className={concerto >= CONCERTO_MAX ? 'rot-td rot-col-concerto is-max' : 'rot-td rot-col-concerto'}
      >
        {(concerto / 100).toFixed(2)}
      </div>
      <div className="rot-td rot-col-energy">{(energy / 100).toFixed(2)}</div>
    </>
  )
}
