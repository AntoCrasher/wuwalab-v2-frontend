import { decodeEchoSet, encodeEchoSet, type EchoSet } from '@/lib/echo/echoSet'

/** The weapon a character holds: which, its level (1-90) and its rank (R1-R5). */
export type WeaponChoice = { id: number; level: number; rank: number }

/**
 * A team member's build as the Characters tab and the team card set it: its level, the levels set on its kit skills
 * (by skill id; a skill left out is at its most), whether the outer and inner stat nodes are on, each inherent skill
 * (bottom up), its sequence (resonance chain nodes unlocked, 0 to 6), its weapon (none: bare-handed), its main
 * echo (an echo id; none: no echo) and its five echoes (none: no echo stats, no set).
 */
export type CharacterBuild = {
  level: number
  skills: Record<number, number>
  outer: boolean
  inner: boolean
  inherents: boolean[]
  sequence: number
  weapon: WeaponChoice | null
  echo: number | null
  echoSet: EchoSet | null
  /** the stored echo set the echoes are a copy of, and the version copied; none: the build's own */
  echoLink: EchoLink | null
  /** its Resonance Mode, 1 or 2 (a character without modes: 1) */
  mode: number
}

/** A tie to a stored echo set: its id and the version its echoes were copied at (opening a rotation refreshes it). */
export type EchoLink = { id: number; version: string }

export const MAX_SEQUENCE = 6
export const MAX_RANK = 5

export const MAX_LEVEL = 90

export const DEFAULT_BUILD: CharacterBuild = {
  level: MAX_LEVEL,
  skills: {},
  outer: true,
  inner: true,
  inherents: [true, true],
  sequence: 0,
  weapon: null,
  echo: null,
  echoSet: null,
  echoLink: null,
  mode: 1,
}

/**
 * One build in the link's `k`: `id~level~flags~skill:level,...~sequence~weapon:level:rank~echo~echoes~set:version~mode`, flags 1 / 0
 * for outer, inner, then each inherent, echoes as `encodeEchoSet`; a link from before the sequence reads as S0, one
 * from before the weapon, the echo or the echoes has none.
 */
function encodeOne(id: number, build: CharacterBuild): string {
  const flags = [build.outer, build.inner, ...build.inherents].map((on) => (on ? '1' : '0')).join('')
  const skills = Object.entries(build.skills)
    .map(([skill, level]) => `${skill}:${level}`)
    .join(',')
  const weapon = build.weapon === null ? '' : `${build.weapon.id}:${build.weapon.level}:${build.weapon.rank}`
  const echoes = build.echoSet === null ? '' : encodeEchoSet(build.echoSet)
  const link = build.echoLink === null ? '' : `${build.echoLink.id}:${build.echoLink.version}`
  return `${id}~${build.level}~${flags}~${skills}~${build.sequence}~${weapon}~${build.echo ?? ''}~${echoes}~${link}~${build.mode}`
}

function isDefault(build: CharacterBuild): boolean {
  return (
    build.level === MAX_LEVEL &&
    Object.keys(build.skills).length === 0 &&
    build.outer &&
    build.inner &&
    build.inherents.every(Boolean) &&
    build.sequence === 0 &&
    build.weapon === null &&
    build.echo === null &&
    build.echoSet === null &&
    build.echoLink === null &&
    build.mode === 1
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
    const [
      id,
      level,
      flags = '',
      skills = '',
      sequence = '0',
      weapon = '',
      echo = '',
      echoes = '',
      link = '',
      mode = '1',
    ] = entry.split('~')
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
      weapon: weaponOf(weapon),
      echo: Number(echo) > 0 ? Number(echo) : null,
      echoSet: decodeEchoSet(echoes),
      echoLink: linkOf(link),
      mode: mode === '2' ? 2 : 1,
    })
  }
  return builds
}

/** A link's `id:version` tie to a stored echo set (none: empty or not both). */
function linkOf(text: string): EchoLink | null {
  const [id, version] = text.split(':')
  return id === undefined || version === undefined || version === '' || !(Number(id) > 0)
    ? null
    : { id: Number(id), version }
}

/** A link's `weapon:level:rank` (none: empty or not three numbers). */
function weaponOf(text: string): WeaponChoice | null {
  const [id, level, rank] = text.split(':').map(Number)
  if (id === undefined || level === undefined || rank === undefined || !(id > 0)) {
    return null
  }
  return {
    id,
    level: Math.min(MAX_LEVEL, Math.max(1, level || MAX_LEVEL)),
    rank: Math.min(MAX_RANK, Math.max(1, rank || 1)),
  }
}

/** What a run takes from a build beyond its skill levels: its level, stat node groups, weapon, inherent skills, echo and echoes. */
export type StatBuild = Pick<
  CharacterBuild,
  'level' | 'outer' | 'inner' | 'weapon' | 'inherents' | 'echo' | 'echoSet' | 'mode'
>

/**
 * What a run sends of the team's builds: the skill levels (by kit skill id), the sequences and the stat builds (by
 * character id).
 */
export type KitSettings = {
  /** the team's slots, the empty ones left out: every member is on the team from the start, as in the game */
  team: number[]
  skillLevels: Record<number, number>
  sequences: Record<number, number>
  builds: Record<number, StatBuild>
}

export function kitOf(builds: Map<number, CharacterBuild>, team: (number | null)[]): KitSettings {
  return {
    team: team.filter((id): id is number => id !== null),
    skillLevels: skillLevelsOf(builds, team),
    sequences: sequencesOf(builds, team),
    builds: statBuildsOf(builds, team),
  }
}

/** The run's `builds`: each team member's level, stat node groups, weapon and echo, by character id (the default ones left out). */
export function statBuildsOf(
  builds: Map<number, CharacterBuild>,
  team: (number | null)[],
): Record<number, StatBuild> {
  return Object.fromEntries(
    team.flatMap((id) => {
      const build = id === null ? undefined : builds.get(id)
      return id === null ||
        build === undefined ||
        (build.level === MAX_LEVEL &&
          build.outer &&
          build.inner &&
          build.weapon === null &&
          build.echo === null &&
          build.echoSet === null &&
          build.mode === 1 &&
          build.inherents.every(Boolean))
        ? []
        : [
            [
              id,
              {
                level: build.level,
                outer: build.outer,
                inner: build.inner,
                weapon: build.weapon,
                inherents: build.inherents,
                echo: build.echo,
                echoSet: build.echoSet,
                mode: build.mode,
              },
            ],
          ]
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
