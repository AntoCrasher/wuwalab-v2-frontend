import { gatherHits } from '@/lib/sim/importHits'
import { useState } from 'react'
import { confirmDialog } from '@/ui'
import { DEFAULT_BUILD, type CharacterBuild } from '@/lib/sim/simBuild'
import {
  importRun,
  type BlockedCancel,
  type ImportedMember,
  type ImportInfo,
  type ImportProgress,
  type RunImport,
} from '@/lib/sim/runImport'
import type { SimRow } from '@/lib/sim/simTypes'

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

function blockedText(blocked: BlockedCancel[], team: ImportedMember[]): string {
  const lines = blocked.map((one) => {
    const who = team.find((member) => member.character === one.character)?.name ?? String(one.character)
    return `${who} · ${one.ability}: ${one.type === 'icancel' ? 'Instant Cancel' : 'Cancel'} (${one.count}×)`
  })
  return `The recording cancels these abilities, and their cancel is turned off. Turn them on in Admin, Cancels, then import again.\n\n${lines.join('\n')}`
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

function finish(answer: RunImport, { builds, load }: Target) {
  if (answer.rows === undefined || (answer.blocked ?? []).length > 0) {
    say('Import stopped', blockedText(answer.blocked ?? [], answer.team))
    return
  }
  const team = answer.team.map((member) => member.character)
  const { rows, rowHits } = gatherHits(answer.rows)
  load(rows, team, buildsOf(answer.team, builds), { ...answer.import, rowHits }, answer.startBuffs ?? [])
}

/**
 * The toolbar's Import run: asks first (it replaces the rotation), reads a combat tracker run file, and loads its
 * rows, team and builds. `progress`: where a running import stands. A run with cancels whose flag is off loads
 * nothing and lists them.
 */
export function useRunImport(target: Target) {
  const [progress, setProgress] = useState<ImportProgress | null>(null)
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
      finish(answer, target)
    } catch (error) {
      setProgress(null)
      say('Import failed', error instanceof Error ? error.message : String(error))
    }
  }
  return { start, progress }
}
