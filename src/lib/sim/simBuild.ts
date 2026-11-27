/**
 * A team member's build as the Characters tab sets it: its level, the levels set on its kit skills (by skill id; a
 * skill left out is at its most), whether the outer and inner stat nodes are on, and each inherent skill (bottom up).
 */
export type CharacterBuild = {
  level: number
  skills: Record<number, number>
  outer: boolean
  inner: boolean
  inherents: boolean[]
}

export const MAX_LEVEL = 90

export const DEFAULT_BUILD: CharacterBuild = {
  level: MAX_LEVEL,
  skills: {},
  outer: true,
  inner: true,
  inherents: [true, true],
}

/** One build in the link's `k`: `id~level~flags~skill:level,...`, flags 1 / 0 for outer, inner, then each inherent. */
function encodeOne(id: number, build: CharacterBuild): string {
  const flags = [build.outer, build.inner, ...build.inherents].map((on) => (on ? '1' : '0')).join('')
  const skills = Object.entries(build.skills)
    .map(([skill, level]) => `${skill}:${level}`)
    .join(',')
  return `${id}~${build.level}~${flags}~${skills}`
}

function isDefault(build: CharacterBuild): boolean {
  return (
    build.level === MAX_LEVEL &&
    Object.keys(build.skills).length === 0 &&
    build.outer &&
    build.inner &&
    build.inherents.every(Boolean)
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
    const [id, level, flags = '', skills = ''] = entry.split('~')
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
    })
  }
  return builds
}

/** The run's `skillLevels`: every level the team's builds set, by kit skill id. */
export function skillLevelsOf(
  builds: Map<number, CharacterBuild>,
  team: (number | null)[],
): Record<number, number> {
  return Object.assign({}, ...team.map((id) => (id === null ? {} : (builds.get(id)?.skills ?? {}))))
}
