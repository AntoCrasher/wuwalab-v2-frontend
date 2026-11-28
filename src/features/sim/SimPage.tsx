import { useEffect, useMemo } from 'react'
import { DEFAULT_BUILD, MAX_LEVEL, type WeaponChoice } from '@/lib/sim/simBuild'
import type { LaneSlot } from '@/lib/sim/simLayout'
import type { SimCharacter } from '@/lib/sim/simTypes'
import { weaponsFor, type SimWeapon } from '@/lib/sim/simWeapons'
import { EmptyNote, LoadGate, useFitToWidth, useJson, useTerms } from '@/ui'
import { AvgCritContext } from './table/avgCrit'
import { CellHoverProvider } from './table/CellHoverProvider'
import { RotationTable } from './table/RotationTable'
import { RowOptionsContext } from './table/rowOptions'
import { SimDock } from './timeline/SimDock'
import { SimSidePanel } from './side/SimSidePanel'
import { EditorParamsProvider } from './EditorParamsProvider'
import { HitDetailsProvider } from './hits/HitDetailsProvider'
import { useEditorGuards } from './save/useEditorGuards'
import { useSavedRotation, type SavedRotation } from './save/useSavedRotation'
import { SimToolbar } from './SimToolbar'
import { joinedBuilds, memberOf, rosterOf, type Member } from './simTeam'
import { TeamPicker } from './team/TeamPicker'
import { useSim } from './useSim'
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

/** The rotation table, its skill lists asking the engine what each row can take there (`rowOptions`). */
function SimTable({ sim, team }: { sim: Sim; team: Member[] }) {
  return (
    <RowOptionsContext.Provider value={sim.askOptions}>
      <AvgCritContext.Provider value={sim.avgCrit}>
        <HitDetailsProvider>
          <CellHoverProvider>
            <RotationTable
              rows={sim.rows}
              team={team}
              timeline={sim.timeline}
              onChange={sim.setRows}
              onUndo={sim.undo}
              onRedo={sim.redo}
            />
          </CellHoverProvider>
        </HitDetailsProvider>
      </AvgCritContext.Provider>
    </RowOptionsContext.Provider>
  )
}

/**
 * The team picker: a slot's S chip sets that build's sequence, its weapon and R chip the build's weapon; a character
 * joining starts at its auto sequence.
 */
function SimTeam({ sim, roster, weapons }: { sim: Sim; roster: Member[]; weapons: SimWeapon[] }) {
  const buildOf = (id: number) => sim.builds.get(id) ?? DEFAULT_BUILD
  const gearOf = (member: Member) => ({
    weapons: weaponsFor(weapons, member.weaponType),
    signature: member.signatureWeapon,
    choice: buildOf(member.id).weapon ?? { id: member.defaultWeapon, level: MAX_LEVEL, rank: 1 },
    onChoice: (weapon: WeaponChoice) => sim.setBuild(member.id, { ...buildOf(member.id), weapon }),
  })
  return (
    <TeamPicker
      roster={roster}
      slots={sim.team}
      sequenceOf={(id) => sim.builds.get(id)?.sequence ?? 0}
      onSequence={(id, sequence) => sim.setBuild(id, { ...buildOf(id), sequence })}
      gearOf={gearOf}
      onChange={(next) => sim.setTeam(next, joinedBuilds(roster, sim.team, next, sim.builds))}
    />
  )
}

/** The timeline dock, its hit card showing damage as the table does (Avg. crit). */
function TimelineDock({ sim, slots }: { sim: Sim; slots: LaneSlot[] }) {
  if (sim.timeline === null) {
    return null
  }
  return (
    <AvgCritContext.Provider value={sim.avgCrit}>
      <SimDock timeline={sim.timeline} slots={slots} />
    </AvgCritContext.Provider>
  )
}

type BodyProps = {
  sim: Sim
  characters: SimCharacter[]
  weapons: SimWeapon[]
  types: string[]
  rotation: SavedRotation
}

/** Drawn once the character and weapon lists are in, so names, colors and the weapon picker are ready from the first frame. */
function SimBody({ sim, characters, weapons, types, rotation }: BodyProps) {
  const { lists } = useTerms()
  const roster = useMemo(() => rosterOf(characters, lists), [characters, lists])
  const team = useMemo(
    () => sim.team.flatMap((id) => (id === null ? [] : (memberOf(roster, id) ?? []))),
    [sim.team, roster],
  )
  const slots: LaneSlot[] = useMemo(
    () => sim.team.map((id) => (id === null ? null : (memberOf(roster, id) ?? null))),
    [sim.team, roster],
  )

  return (
    <>
      <SimTeam sim={sim} roster={roster} weapons={weapons} />
      <div className="sim-work">
        <div className="sim-main">
          <SimToolbar
            result={sim.result}
            canUndo={sim.canUndo}
            canRedo={sim.canRedo}
            hasRows={sim.rows.length > 0}
            avgCrit={sim.avgCrit}
            onAvgCrit={sim.toggleAvgCrit}
            onUndo={sim.undo}
            onRedo={sim.redo}
            onClear={() => sim.setRows([])}
            onRecalculate={sim.recalculate}
            rotation={rotation}
          />
          <SimTable sim={sim} team={team} />
          {sim.result.state === 'error' && <EmptyNote>The run failed: {sim.result.message}</EmptyNote>}
        </div>
        <SimSidePanel
          info={rotation}
          types={types}
          build={{ members: team, builds: sim.builds, onBuild: sim.setBuild }}
          fps={sim.fps}
          enemyGap={sim.enemyGap}
          timing={sim.timing}
          onFps={sim.setFps}
          onEnemyGap={sim.setEnemyGap}
          onTiming={sim.setTiming}
        />
      </div>
      <TimelineDock sim={sim} slots={slots} />
    </>
  )
}

/** The editor, its state kept in the page (`EditorParamsProvider`), not the address. */
export function SimPage() {
  return (
    <EditorParamsProvider>
      <SimEditor />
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
  // loaded with the characters, both at once: the weapon picker has its list before the first click
  const weapons = useJson<SimWeapon[]>('/api/engine/weapons')
  // the Info tab's difficulty list: loaded with the page, not each time the tab opens
  const types = useJson<string[]>('/api/rotations/types')

  return (
    <div className="container sim-editor">
      <div className="page-header">
        <h1 className="page-title">Damage Simulator</h1>
      </div>
      <LoadGate loaded={characters}>
        {(list) => (
          <LoadGate loaded={weapons}>
            {(weaponList) => (
              <LoadGate loaded={types}>
                {(typeList) => (
                  <SimBody
                    sim={sim}
                    characters={list}
                    weapons={weaponList}
                    types={typeList}
                    rotation={rotation}
                  />
                )}
              </LoadGate>
            )}
          </LoadGate>
        )}
      </LoadGate>
    </div>
  )
}
