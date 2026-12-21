import { Tooltip } from '@astryxdesign/core/Tooltip'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import type { StoredEchoSet } from '@/lib/echo/echoSetApi'
import { gameImage } from '@/lib/echoRosterTypes'
import { CharacterIcon } from '../character/CharacterIcon'
import './echoSetDialogs.css'

/** a sonata shows once it has this many pieces: fewer give no set bonus */
const MIN_PIECES = 2
const MAIN_SIZE = 30

type Chip = { id: number; name: string; icon: string | null; pieces: number }

/** The set's sonatas with a bonus, most pieces first. */
function sonataChips(set: StoredEchoSet, options: EchoOptions): Chip[] {
  const counts = new Map<number, number>()
  for (const slot of set.slots) {
    if (slot !== null) {
      counts.set(slot.sonata, (counts.get(slot.sonata) ?? 0) + 1)
    }
  }
  return [...counts]
    .filter(([, pieces]) => pieces >= MIN_PIECES)
    .sort((a, b) => b[1] - a[1])
    .map(([id, pieces]) => {
      const sonata = options.sonatas.find((one) => one.id === id)
      return { id, name: sonata?.name ?? `Sonata ${id}`, icon: sonata?.icon ?? null, pieces }
    })
}

type MainProps = { set: StoredEchoSet; options: EchoOptions; size?: number }

/** A stored set's main echo, with no box as the admin lists show a head (none: an empty box); hovering names it. */
export function SetMainEcho({ set, options, size = MAIN_SIZE }: MainProps) {
  const main = options.echoes.find((one) => one.id === set.mainEcho)
  return (
    <Tooltip content={main?.name ?? 'No main echo'} hasHoverIndication={false}>
      <span className="eset-main">
        {main?.headIcon == null ? (
          <span className="eset-main-none" style={{ width: size, height: size }} aria-hidden="true" />
        ) : (
          <CharacterIcon icon={main.headIcon} name={main.name} size={size} bare />
        )}
      </span>
    </Tooltip>
  )
}

/** A stored set's sonatas: each one's icon with its piece count; hovering one names it. */
export function SetSonatas({ set, options }: { set: StoredEchoSet; options: EchoOptions }) {
  return (
    <span className="eset-sonatas">
      {sonataChips(set, options).map((chip) => (
        <Tooltip key={chip.id} content={`${chip.name} (${chip.pieces}pc)`} hasHoverIndication={false}>
          <span className="eset-sonata">
            {chip.icon === null ? (
              <span className="eset-sonata-dot" aria-hidden="true" />
            ) : (
              <img src={gameImage(chip.icon)} alt="" />
            )}
            <span className="eset-sonata-n">{chip.pieces}</span>
          </span>
        </Tooltip>
      ))}
    </span>
  )
}
