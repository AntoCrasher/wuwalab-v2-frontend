import { useEffect, useMemo } from 'react'
import { DEFAULT_BUILD, MAX_LEVEL, type WeaponChoice } from '@/lib/sim/simBuild'
import type { LaneSlot } from '@/lib/sim/simLayout'
import type { RunWindow } from '@/lib/sim/simLoop'
import type { SimCharacter, SimTimeline } from '@/lib/sim/simTypes'
import type { SimEcho } from '@/lib/sim/simEchoes'
import { weaponsFor } from '@/lib/sim/simWeapons'
import { EmptyNote, LoadGate, Loading, ProgressDialog, useFitToWidth, useJson, useTerms } from '@/ui'
import { AvgCritContext } from './table/avgCrit'
import { SimDock } from './timeline/SimDock'
import { SimSidePanel } from './side/SimSidePanel'
import { EditorParamsProvider } from './EditorParamsProvider'
import { useEditorGuards } from './save/useEditorGuards'
import { useSavedRotation, type SavedRotation } from './save/useSavedRotation'
import { useSelectedWindow } from './rowSelection'
import { RowSelectionProvider } from './RowSelectionProvider'
import { RunCursor } from './RunCursor'
import { SimTable } from './SimTable'
import { SimToolbar } from './SimToolbar'
import { joinedBuilds, memberOf, rosterOf, withEcho, type Member } from './simTeam'
import { TeamPicker } from './team/TeamPicker'
import { useFirstResult } from './useFirstResult'
import { useRowIds } from './useRowIds'
import { useRunImport } from './useRunImport'
import { useLoopWindow } from './useLoopWindow'
import { useSim } from './useSim'
import { useSimLists, type Lists } from './useSimLists'
import { echoGearOf } from './simEchoGear'
import { generatorOf } from './simGenerate'
import { useEchoSetStore } from './useEchoSetStore'
import './sim.css'
import './table/rowNotes.css'
import './table/simCells.css'
import './timeline/simDock.css'
import './simHead.css'
import './table/simHits.css'
import './side/simSide.css'
import './simToolbar.css'

const SIM_DESIGN_WIDTH = 1950

/** Marks <body> while the sim is open: its portalled menus are styled from it (a body:has() rule re-ran on every hover). */
function useSimBodyClass() {
  useEffect(() => {
    document.body.classList.add('sim-page')
    return () => document.body.classList.remove('sim-page')
  }, [])
}

type Sim = ReturnType<typeof useSim>

/** The side panel's Settings tab: the run's settings. */
const sideRunOf = (sim: Sim, team: Member[]) => ({
  startBuffs: { team: team.map((member) => member.id), report: sim.timeline?.startBuffs ?? [] },
  fps: sim.fps,
  enemyGap: sim.enemyGap,
  timing: sim.timing,
  onFps: sim.setFps,
  onEnemyGap: sim.setEnemyGap,
  onTiming: sim.setTiming,
})

/**
 * The team picker: a slot's S chip sets that build's sequence, its weapon and R chip the build's weapon; a character
 * joining starts at its auto sequence.
 */
function SimTeam({ sim, roster, lists }: { sim: Sim; roster: Member[]; lists: Lists }) {
  const { weapons, echoes, echoOptions } = lists
  const store = useEchoSetStore()
  const generate = generatorOf(sim.result, sim.builds, sim.recalculate)
  const buildOf = (id: number) => sim.builds.get(id) ?? DEFAULT_BUILD
  const gearOf = (member: Member) => ({
    weapons: weaponsFor(weapons, member.weaponType),
    signature: member.signatureWeapon,
    choice: buildOf(member.id).weapon ?? { id: member.defaultWeapon, level: MAX_LEVEL, rank: 1 },
    onChoice: (weapon: WeaponChoice) => sim.setBuild(member.id, { ...buildOf(member.id), weapon }),
    mode: buildOf(member.id).mode,
    onMode: (mode: number) => sim.setBuild(member.id, { ...buildOf(member.id), mode }),
  })
  return (
    <TeamPicker
      roster={roster}
      slots={sim.team}
      sequenceOf={(id) => sim.builds.get(id)?.sequence ?? 0}
      onSequence={(id, sequence) => sim.setBuild(id, { ...buildOf(id), sequence })}
      gearOf={gearOf}
      echoOf={(member) =>
        echoGearOf({
          id: member.id,
          position: member.position,
          generate,
          build: buildOf(member.id),
          store,
          echoes,
          options: echoOptions,
          rows: sim.rows,
          setBuild: sim.setBuild,
        })
      }
      onChange={(next) => sim.setTeam(next, joinedBuilds(roster, sim.team, next, sim.builds))}
    />
  )
}

/** The timeline dock, its hit card showing damage as the table does (Avg. crit). */
function TimelineDock({ sim, slots, loop }: { sim: Sim; slots: LaneSlot[]; loop: RunWindow | null }) {
  const selection = useSelectedWindow(sim)
  if (sim.timeline === null) {
    return null
  }
  return (
    <AvgCritContext.Provider value={sim.avgCrit}>
      <SimDock timeline={sim.timeline} slots={slots} loop={loop} selection={selection} />
    </AvgCritContext.Provider>
  )
}

type BodyProps = {
  sim: Sim
  characters: SimCharacter[]
  lists: Lists
  types: string[]
  rotation: SavedRotation
}

/** The team's members in slot order, each one's rows naming its main echo's too. */
function useTeamMembers(sim: Sim, roster: Member[], echoes: SimEcho[]): Member[] {
  return useMemo(
    () =>
      sim.team.flatMap((id) => {
        const member = id === null ? undefined : memberOf(roster, id)
        const echo = echoes.find((one) => one.id === (id === null ? null : sim.builds.get(id)?.echo))
        return member === undefined ? [] : [withEcho(member, echo)]
      }),
    [sim.team, roster, sim.builds, echoes],
  )
}

/** The timeline's lanes: the team's slots, an open one null. */
function useSlots({ team }: Sim, roster: Member[]): LaneSlot[] {
  return useMemo(
    () => team.map((id) => (id === null ? null : (memberOf(roster, id) ?? null))),
    [team, roster],
  )
}

/**
 * The errors of a run that name no row of the table (the engine could not tell which one): shown under it, so a run
 * that stopped never looks like one that is only empty.
 */
function StoppedNote({ timeline, rows }: { timeline: SimTimeline | null; rows: number }) {
  const loose = timeline?.errors.filter((error) => error.row < 0 || error.row >= rows) ?? []
  return loose.map((error, at) => <EmptyNote key={at}>The run stopped: {error.message}</EmptyNote>)
}

/** The Results tab's part of the editor: the run, and the builds it is shown on. */
function resultsOf(sim: Sim, team: Member[], { echoOptions }: Lists, loop: RunWindow | null) {
  const { timeline, rows, builds, avgCrit } = sim
  return { timeline, rows, loop, team, builds, average: avgCrit, echoOptions }
}

/** The Import tab's part of the editor: the run the rotation came from, and what its buttons change. */
function importedOf(sim: Sim, team: Member[]) {
  if (sim.imported === null) {
    return null
  }
  return {
    info: sim.imported,
    rows: sim.rows,
    team,
    timeline: sim.timeline,
    builds: sim.builds,
    onBuild: sim.setBuild,
    onBuilds: sim.setBuilds,
  }
}

/** Drawn once the character and weapon lists are in, so names, colors and the weapon picker are ready from the first frame. */
function SimBody({ sim, characters, lists: gear, types, rotation }: BodyProps) {
  const { lists } = useTerms()
  const roster = useMemo(() => rosterOf(characters, lists), [characters, lists])
  const team = useTeamMembers(sim, roster, gear.echoes)
  useRowIds(sim.rows, team, sim.setRows)
  const loop = useLoopWindow(sim)
  const importRun = useRunImport({ builds: sim.builds, load: sim.load })
  const slots = useSlots(sim, roster)

  return (
    <>
      <SimTeam sim={sim} roster={roster} lists={gear} />
      <div className="sim-work">
        <div className="sim-main">
          <SimToolbar
            result={sim.result}
            position={sim.position}
            canUndo={sim.canUndo}
            canRedo={sim.canRedo}
            hasRows={sim.rows.length > 0}
            avgCrit={sim.avgCrit}
            onAvgCrit={sim.toggleAvgCrit}
            onUndo={sim.undo}
            onRedo={sim.redo}
            onClear={() => sim.setRows([])}
            onImport={importRun.start}
            onRecalculate={sim.recalculate}
            rotation={rotation}
          />
          <SimTable sim={sim} team={team} options={gear.echoOptions} />
          <RunCursor position={sim.position} />
          {sim.result.state === 'error' && <EmptyNote>The run failed: {sim.result.message}</EmptyNote>}
          <StoppedNote timeline={sim.timeline} rows={sim.rows.length} />
        </div>
        <SimSidePanel
          results={resultsOf(sim, team, gear, loop)}
          info={rotation}
          described={{ rows: sim.rows, team, publishedAt: rotation.publishedAt }}
          types={types}
          build={{ members: team, builds: sim.builds, onBuild: sim.setBuild }}
          imported={importedOf(sim, team)}
          {...sideRunOf(sim, team)}
        />
      </div>
      <TimelineDock sim={sim} slots={slots} loop={loop} />
      {importRun.progress !== null && <ProgressDialog title="Importing the run" {...importRun.progress} />}
    </>
  )
}

/** The editor, its state kept in the page (`EditorParamsProvider`), not the address. */
export function SimPage() {
  return (
    <EditorParamsProvider>
      <RowSelectionProvider>
        <SimEditor />
      </RowSelectionProvider>
    </EditorParamsProvider>
  )
}

function SimEditor() {
  useFitToWidth(SIM_DESIGN_WIDTH)
  useSimBodyClass()
  const sim = useSim()
  const rotation = useSavedRotation(sim)
  useEditorGuards(rotation)
  const characters = useJson<SimCharacter[]>('/api/engine/characters')
  const lists = useSimLists()
  // the Details tab's difficulty list: loaded with the page, not each time the tab opens
  const types = useJson<string[]>('/api/rotations/types')
  const waiting = useFirstResult(sim, rotation)

  return (
    <div className="container sim-editor">
      <div className="page-header">
        <h1 className="page-title">Damage Simulator</h1>
      </div>
      {waiting && <Loading />}
      {!waiting && (
        <LoadGate loaded={characters}>
          {(list) => (
            <LoadGate loaded={lists}>
              {(gear) => (
                <LoadGate loaded={types}>
                  {(typeList) => (
                    <SimBody sim={sim} characters={list} lists={gear} types={typeList} rotation={rotation} />
                  )}
                </LoadGate>
              )}
            </LoadGate>
          )}
        </LoadGate>
      )}
    </div>
  )
}
