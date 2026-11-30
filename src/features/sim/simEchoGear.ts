import type { EchoOptions } from '@/lib/echo/echoOptions'
import { fitMain, type EchoSet } from '@/lib/echo/echoSet'
import type { StoredEchoSet } from '@/lib/echo/echoSetApi'
import type { GenRule } from '@/lib/sim/generateEchoes'
import type { CharacterBuild, EchoLink } from '@/lib/sim/simBuild'
import { rowsForEcho, type SimEcho } from '@/lib/sim/simEchoes'
import type { SimRow } from '@/lib/sim/simTypes'
import { toastError, toastSuccess } from '@/ui'
import { RULE_NAMES, type Generator } from './simGenerate'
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
  /** the team's Generate Avg / High (`generatorOf`) */
  generate: Generator
  setBuild: (id: number, build: CharacterBuild, rows?: SimRow[]) => void
}

/**
 * Generate on the Load dialog: the team's sets are made, this member's is worn, its own echoes after (tied to no set).
 */
function wearGenerated(
  id: number,
  generate: Generator,
  put: (set: EchoSet | null, echo: number | null, link: EchoLink | null) => void,
) {
  return async (rule: GenRule): Promise<boolean> => {
    const generated = await generate.run()
    if (generated === null) {
      return false
    }
    const mine = generated[rule][String(id)]
    if (mine === undefined) {
      toastError('No set generated', generated.skipped[String(id)] ?? 'this member was left out')
      return false
    }
    put(mine.echoSet, mine.echo, null)
    toastSuccess(`Generated the ${RULE_NAMES[rule]} build`)
    return true
  }
}

/**
 * A member's echoes on its team card: the main echo, the five echoes and the stored set they are tied to, set
 * together. A change by hand (the editor, a paste, the main echo) unties them, as v1; Load, Save and ↺ tie them. A new
 * main echo renames the rows that cast the old one's skills (`rowsForEcho`) and moves the first slot to its cost and
 * sonata (`fitMain`).
 */
export function echoGearOf(input: Input): Omit<EchoGear, 'open' | 'onOpen'> {
  const { id, position, build, echoes, options, rows, store, generate, setBuild } = input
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
    generateOff: generate.off,
    onGenerate: wearGenerated(id, generate, put),
    onRefresh: () =>
      store.reload().then(
        () => undefined,
        () => undefined,
      ),
  }
}
