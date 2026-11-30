import { runPartOf } from '@/lib/echo/echoSet'
import type { KitSettings } from '@/lib/sim/simBuild'

/** The team's builds with only what of their echoes changes a run (`runPartOf`): a change of the rest is evaluated. */
export function runKeyOf(kit: KitSettings): string {
  const builds = Object.entries(kit.builds).map(([id, build]) => [
    id,
    { ...build, echoSet: build.echoSet === null ? null : runPartOf(build.echoSet) },
  ])
  return JSON.stringify({ ...kit, builds })
}

/** The team's echo stats as a key. */
export function statsKeyOf(kit: KitSettings): string {
  return JSON.stringify(Object.entries(kit.builds).map(([id, build]) => [id, build.echoSet]))
}

/** What the timeline on screen was drawn with: its run's key and its echo stats. */
export type Shown = { run: string; stats: string }
