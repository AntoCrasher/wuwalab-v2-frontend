import { Tooltip } from '@/ui'

/** Concerto's most, in hundredths (the engine's `Resources::CONCERTO_MAX`) */
const CONCERTO_MAX = 10000

const READY = 'Outro ready'
const NOT_ACTIVE = 'Full, but the Outro is not ready: it needs a hit on field, or Concerto to change'

/** The Concerto cell: orange at 100, marked while the Outro is ready, and saying why a full bar is not. */
function Concerto({ concerto, ready }: { concerto: number; ready: boolean }) {
  const text = (concerto / 100).toFixed(2)
  if (concerto < CONCERTO_MAX) {
    return <div className="rot-td rot-col-concerto">{text}</div>
  }
  return (
    <div className={ready ? 'rot-td rot-col-concerto is-max is-ready' : 'rot-td rot-col-concerto is-max'}>
      <Tooltip content={ready ? READY : NOT_ACTIVE} hasHoverIndication={false}>
        <span>{text}</span>
      </Tooltip>
    </div>
  )
}

/**
 * The row's Concerto (in the v1 orange at 100) and Energy, as the game shows them: hundredths, two decimals.
 * `held`: the character's Energy, Concerto and whether its Outro is ready (1) at the row's cast (what the cast gives
 * or spends there included), null with no cast.
 */
export function ResourceCells({ held }: { held: [number, number, number] | null }) {
  if (held === null) {
    return (
      <>
        <div className="rot-td rot-col-concerto dim">—</div>
        <div className="rot-td rot-col-energy dim">—</div>
      </>
    )
  }
  const [energy, concerto, ready] = held
  return (
    <>
      <Concerto concerto={concerto} ready={ready === 1} />
      <div className="rot-td rot-col-energy">{(energy / 100).toFixed(2)}</div>
    </>
  )
}
