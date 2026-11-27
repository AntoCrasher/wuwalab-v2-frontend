/**
 * A team member's build as the Characters tab sets it: its level, the levels set on its kit skills (by skill id; a
 * skill left out is at its most), whether the outer and inner stat nodes are on, each inherent skill (bottom up),
 * and its sequence (resonance chain nodes unlocked, 0 to 6).
 */
export type CharacterBuild = {
  level: number
  skills: Record<number, number>
  outer: boolean
  inner: boolean
  inherents: boolean[]
  sequence: number
}

export const MAX_SEQUENCE = 6

export const MAX_LEVEL = 90

export const DEFAULT_BUILD: CharacterBuild = {
  level: MAX_LEVEL,
  skills: {},
  outer: true,
  inner: true,
  inherents: [true, true],
  sequence: 0,
}

/**
 * One build in the link's `k`: `id~level~flags~skill:level,...~sequence`, flags 1 / 0 for outer, inner, then each
 * inherent; a link from before the sequence reads as S0.
 */
function encodeOne(id: number, build: CharacterBuild): string {
  const flags = [build.outer, build.inner, ...build.inherents].map((on) => (on ? '1' : '0')).join('')
  const skills = Object.entries(build.skills)
    .map(([skill, level]) => `${skill}:${level}`)
    .join(',')
  return `${id}~${build.level}~${flags}~${skills}~${build.sequence}`
}

function isDefault(build: CharacterBuild): boolean {
  return (
    build.level === MAX_LEVEL &&
    Object.keys(build.skills).length === 0 &&
    build.outer &&
    build.inner &&
    build.inherents.every(Boolean) &&
    build.sequence === 0
  )
}

/** The link's `k`: every build but the default ones, `|` between them. */
export function encodeBuilds(builds: Map<number, CharacterBuild>): string {
  return [...builds]
    .filter(([, build]) => !isDefault(build))
    .map(([id, build]) => encodeOne(id, build))
    .join('|')
}

export function decodeBuilds(text: string): Map<number, CharacterBuild> {
  const builds = new Map<number, CharacterBuild>()
  for (const entry of text.split('|').filter((one) => one !== '')) {
    const [id, level, flags = '', skills = '', sequence = '0'] = entry.split('~')
    const on = (index: number) => flags[index] !== '0'
    const levels: Record<number, number> = {}
    for (const pair of skills.split(',').filter((one) => one !== '')) {
      const [skill, value] = pair.split(':')
      levels[Number(skill)] = Number(value)
    }
    builds.set(Number(id), {
      level: Number(level) || MAX_LEVEL,
      skills: levels,
      outer: on(0),
      inner: on(1),
      inherents: [on(2), on(3)],
      sequence: Math.min(MAX_SEQUENCE, Math.max(0, Number(sequence) || 0)),
    })
  }
  return builds
}

/** What a run's stats take from a build: its level and the stat node groups it has. */
export type StatBuild = Pick<CharacterBuild, 'level' | 'outer' | 'inner'>

/**
 * What a run sends of the team's builds: the skill levels (by kit skill id), the sequences and the stat builds (by
 * character id).
 */
export type KitSettings = {
  skillLevels: Record<number, number>
  sequences: Record<number, number>
  builds: Record<number, StatBuild>
}

export function kitOf(builds: Map<number, CharacterBuild>, team: (number | null)[]): KitSettings {
  return {
    skillLevels: skillLevelsOf(builds, team),
    sequences: sequencesOf(builds, team),
    builds: statBuildsOf(builds, team),
  }
}

/** The run's `builds`: each team member's level and stat node groups, by character id (the default ones left out). */
export function statBuildsOf(
  builds: Map<number, CharacterBuild>,
  team: (number | null)[],
): Record<number, StatBuild> {
  return Object.fromEntries(
    team.flatMap((id) => {
      const build = id === null ? undefined : builds.get(id)
      return id === null || build === undefined || (build.level === MAX_LEVEL && build.outer && build.inner)
        ? []
        : [[id, { level: build.level, outer: build.outer, inner: build.inner }]]
    }),
  )
}

/** The run's `sequences`: each team member's, by character id (S0 left out). */
export function sequencesOf(
  builds: Map<number, CharacterBuild>,
  team: (number | null)[],
): Record<number, number> {
  return Object.fromEntries(
    team.flatMap((id) => {
      const sequence = id === null ? 0 : (builds.get(id)?.sequence ?? 0)
      return id === null || sequence === 0 ? [] : [[id, sequence]]
    }),
  )
}

/** The run's `skillLevels`: every level the team's builds set, by kit skill id. */
export function skillLevelsOf(
  builds: Map<number, CharacterBuild>,
  team: (number | null)[],
): Record<number, number> {
  return Object.assign({}, ...team.map((id) => (id === null ? {} : (builds.get(id)?.skills ?? {}))))
}
