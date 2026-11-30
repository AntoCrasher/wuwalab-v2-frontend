import type { EchoOptions } from '@/lib/echo/echoOptions'
import { fitMain, type EchoSet } from '@/lib/echo/echoSet'
import type { StoredEchoSet } from '@/lib/echo/echoSetApi'
import type { CharacterBuild, EchoLink } from '@/lib/sim/simBuild'
import { rowsForEcho, type SimEcho } from '@/lib/sim/simEchoes'
import type { SimRow } from '@/lib/sim/simTypes'
import { resetEchoes, saveEchoes } from './simEchoSetActions'
import type { EchoGear } from './team/EchoSlot'
import type { EchoSetStore } from './useEchoSetStore'

type Input = {
  id: number
  /** its place: its stored sets are its place's (either Rover body lists the same ones) */
  position: number
  build: CharacterBuild
  echoes: SimEcho[]
  options: EchoOptions
  rows: SimRow[]
  store: EchoSetStore
  setBuild: (id: number, build: CharacterBuild, rows?: SimRow[]) => void
}

/**
 * A member's echoes on its team card: the main echo, the five echoes and the stored set they are tied to, set
 * together. A change by hand (the editor, a paste, the main echo) unties them, as v1; Load, Save and ↺ tie them. A new
 * main echo renames the rows that cast the old one's skills (`rowsForEcho`) and moves the first slot to its cost and
 * sonata (`fitMain`).
 */
export function echoGearOf(input: Input): Omit<EchoGear, 'open' | 'onOpen'> {
  const { id, position, build, echoes, options, rows, store, setBuild } = input
  const byId = (echo: number | null) => echoes.find((one) => one.id === echo)
  const put = (set: EchoSet | null, echo: number | null, link: EchoLink | null) => {
    const changed = echo !== build.echo
    const next = { ...build, echo, echoSet: set, echoLink: link }
    setBuild(id, next, changed ? rowsForEcho(rows, id, byId(build.echo), byId(echo)) : undefined)
  }
  const apply = (set: StoredEchoSet) => put(set.slots, set.mainEcho, { id: set.id, version: set.version })
  const fitted = (echo: number) =>
    fitMain(
      build.echoSet,
      options.echoes.find((one) => one.id === echo),
      options,
    )
  return {
    echoes,
    main: build.echo,
    set: build.echoSet,
    options,
    onEchoes: (set, echo) => put(set, echo, null),
    onMain: (echo) => put(echo === null ? build.echoSet : fitted(echo), echo, null),
    stored: store.sets
      .filter((set) => set.character === position)
      .sort((a, b) => a.sortIndex - b.sortIndex || a.id - b.id),
    link: build.echoLink,
    onLoad: apply,
    onSave: (setName, notes) => saveEchoes({ id, name: setName, notes, build, store, apply }),
    onReset: () => void resetEchoes({ build, store, apply }),
    // a failed ask keeps the sets already here: the dialog still opens
    onRefresh: () =>
      store.reload().then(
        () => undefined,
        () => undefined,
      ),
  }
}
