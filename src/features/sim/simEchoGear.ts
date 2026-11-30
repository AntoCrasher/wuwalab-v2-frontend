import type { EchoOptions } from '@/lib/echo/echoOptions'
import { fitMain, type EchoSet } from '@/lib/echo/echoSet'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import { rowsForEcho, type SimEcho } from '@/lib/sim/simEchoes'
import type { SimRow } from '@/lib/sim/simTypes'
import type { EchoGear } from './team/EchoSlot'

type Input = {
  id: number
  build: CharacterBuild
  echoes: SimEcho[]
  options: EchoOptions
  rows: SimRow[]
  setBuild: (id: number, build: CharacterBuild, rows?: SimRow[]) => void
}

/**
 * A member's echoes on its team card: the main echo and the five echoes, set together. A new main echo renames the
 * rows that cast the old one's skills (`rowsForEcho`) and moves the first slot to its cost and sonata (`fitMain`).
 */
export function echoGearOf({
  id,
  build,
  echoes,
  options,
  rows,
  setBuild,
}: Input): Omit<EchoGear, 'open' | 'onOpen'> {
  const byId = (echo: number | null) => echoes.find((one) => one.id === echo)
  const onEchoes = (set: EchoSet | null, echo: number | null) => {
    const changed = echo !== build.echo
    setBuild(
      id,
      { ...build, echo, echoSet: set },
      changed ? rowsForEcho(rows, id, byId(build.echo), byId(echo)) : undefined,
    )
  }
  return {
    echoes,
    main: build.echo,
    set: build.echoSet,
    options,
    onEchoes,
    onMain: (echo) =>
      onEchoes(
        echo === null
          ? build.echoSet
          : fitMain(
              build.echoSet,
              options.echoes.find((one) => one.id === echo),
              options,
            ),
        echo,
      ),
  }
}
