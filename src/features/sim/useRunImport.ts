import { gatherHits } from '@/lib/sim/importHits'
import { useState } from 'react'
import { confirmDialog } from '@/ui'
import { DEFAULT_BUILD, type CharacterBuild } from '@/lib/sim/simBuild'
import {
  importRun,
  type ImportedMember,
  type ImportInfo,
  type ImportProgress,
  type RunImport,
} from '@/lib/sim/runImport'
import { recordingClock } from '@/lib/sim/recordingClock'
import type { SimRow } from '@/lib/sim/simTypes'
import type { StoppedImport } from './importStopped/stoppedCases'

type Target = {
  builds: Map<number, CharacterBuild>
  /** the rotation's rows, team and builds replaced in one undo step */
  load: (
    rows: SimRow[],
    team: number[],
    builds: Map<number, CharacterBuild>,
    info?: ImportInfo,
    startBuffs?: string[],
  ) => void
}

/** The file the player picks, read as JSON; none when the picker is closed. */
function pickRun(): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,application/json'
    input.oncancel = () => resolve(undefined)
    input.onchange = () => {
      const file = input.files?.[0]
      if (file === undefined) {
        resolve(undefined)
        return
      }
      file.text().then((text) => resolve(JSON.parse(text) as unknown), reject)
    }
    input.click()
  })
}

/** A run's build as the editor holds one: over the one here (or the default), its skills a record even when none. */
export function importedBuild(build: CharacterBuild, current: CharacterBuild | undefined): CharacterBuild {
  const skills = Array.isArray(build.skills) ? {} : (build.skills ?? {})
  return { ...(current ?? DEFAULT_BUILD), ...build, skills }
}

/** The run's builds over the ones here. */
function buildsOf(team: ImportedMember[], current: Map<number, CharacterBuild>): Map<number, CharacterBuild> {
  const builds = new Map(current)
  team.forEach(({ character, build }) => {
    if (build !== null && build !== undefined) {
      builds.set(character, importedBuild(build, current.get(character)))
    }
  })
  return builds
}

function say(title: string, message: string) {
  void confirmDialog({ title, message, confirmLabel: 'OK' })
}

/** Loads the answer's rotation; false when it has none (cancels whose flag is off). */
function loaded(answer: RunImport, { builds, load }: Target): boolean {
  if (answer.rows === undefined || (answer.blocked ?? []).length > 0) {
    return false
  }
  const team = answer.team.map((member) => member.character)
  const { rows, rowHits } = gatherHits(answer.rows)
  load(rows, team, buildsOf(answer.team, builds), { ...answer.import, rowHits }, answer.startBuffs ?? [])
  return true
}

/**
 * The toolbar's Import run: asks first (it replaces the rotation), reads a combat tracker run file, and loads its
 * rows, team and builds. `progress`: where a running import stands. A run with cancels whose flag is off loads
 * nothing: `stopped` is what its box shows (`ImportStopped`), until `dismiss`.
 */
export function useRunImport(target: Target) {
  const [progress, setProgress] = useState<ImportProgress | null>(null)
  const [stopped, setStopped] = useState<StoppedImport | null>(null)
  const start = async () => {
    const yes = await confirmDialog({
      title: 'Import a recorded run?',
      message: 'This replaces the current rotation: its rows, team and builds. Undo (Ctrl+Z) brings it back.',
      confirmLabel: 'Choose run file',
    })
    if (!yes) {
      return
    }
    try {
      const run = await pickRun()
      if (run === undefined) {
        return
      }
      setProgress({ step: 'read', label: 'Sending the run', done: 0, total: 1 })
      const answer = await importRun(run, setProgress)
      setProgress(null)
      if (!loaded(answer, target)) {
        setStopped({ blocked: answer.blocked ?? [], team: answer.team, clock: recordingClock(run) })
      }
    } catch (error) {
      setProgress(null)
      say('Import failed', error instanceof Error ? error.message : String(error))
    }
  }
  return { start, progress, stopped, dismiss: () => setStopped(null) }
}
