/** Concerto's most, in hundredths (the engine's `Resources::CONCERTO_MAX`) */
const CONCERTO_MAX = 10000

/**
 * The row's Concerto (in the v1 orange at 100) and Energy, as the game shows them: hundredths, two decimals.
 * `held`: the character's Energy and Concerto at the row's cast (what the cast gives or spends there included), null with no cast.
 */
export function ResourceCells({ held }: { held: [number, number] | null }) {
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
