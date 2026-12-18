import type { AbilityFrames } from '@/lib/frameTypes'

/** The jump: no skill, the engine's own row, listed as a shared ability by this id (FrameData::JUMP_ID). */
export const JUMP_ID = 0

/** skill_genre ids */
const OUTRO = 12

/**
 * The genre shown: an Outro's skill is often genre None (Phoebe's 1506400), but it is cast by the swap that plays
 * it (`intro_swap`), which makes it the Outro.
 */
export function genreOf(ability: AbilityFrames): number {
  return ability.castBy === 'intro_swap' ? OUTRO : ability.genre
}

/**
 * The page's sections, in page order: the fixed list /admin/abilities picks one from (the backend's
 * `AbilitySection`; v1's genre groups and group labels, with Echo Skill and Movement). The genres are where an
 * ability with none picked goes.
 */
const SECTIONS: [string, number[]][] = [
  ['Intro / Outro', [4, OUTRO]],
  // a dodge counter is a basic attack's branch: it sits with them
  ['Basic Attack', [0, 5]],
  ['Heavy Attack', [1]],
  ['Resonance Skill', [2]],
  ['Resonance Liberation', [3]],
  ['Forte', []],
  ['Tune Break Skill', [13]],
  ['Dodge', []],
  ['Dodge Counter', []],
  ['Dash', []],
  // an echo's skills, on its own page
  ['Echo Skill', [9]],
  ['Movement', [6, 7, 8, 11]],
  ['Other', []],
]

/** The sections an ability can be put in. */
export const SECTION_LABELS = SECTIONS.map(([label]) => label)

export type Section = { label: string; abilities: AbilityFrames[] }

/** The section its genre gives: where it goes with none picked. */
export function genreSectionOf(ability: AbilityFrames): string {
  if (ability.abilityId === JUMP_ID) {
    return 'Movement'
  }
  const genre = genreOf(ability)
  return SECTIONS.find(([, genres]) => genres.includes(genre))?.[0] ?? 'Other'
}

/** Its section: the one /admin/abilities picked, else its genre's. */
function labelOf(ability: AbilityFrames): string {
  return ability.page?.section ?? genreSectionOf(ability)
}

/** The abilities a name filter keeps, in their sections in page order; a swap-in version another names is left out. */
export function sectionsOf(abilities: AbilityFrames[], query: string): Section[] {
  const needle = query.trim().toLowerCase()
  const shown = abilities.filter(
    (ability) => ability.linked !== true && (needle === '' || ability.name.toLowerCase().includes(needle)),
  )
  // a variant sits in its ability's section, right after it, whatever its own row says
  const plain = shown.filter((ability) => ability.variant === undefined)
  const lists = (ability: AbilityFrames, own: AbilityFrames[]) =>
    ability.variantRequired === true && own.length > 0 ? own : [ability, ...own]
  const bases = new Map(
    abilities.filter((one) => one.variant === undefined).map((one) => [one.abilityId, one]),
  )
  const variantsOf = (ability: AbilityFrames) =>
    shown.filter((one) => one.variant !== undefined && one.abilityId === ability.abilityId)
  const orphans = shown.filter(
    (one) => one.variant !== undefined && !plain.some((base) => base.abilityId === one.abilityId),
  )
  const listed = [...plain.flatMap((ability) => lists(ability, variantsOf(ability))), ...orphans]
  return SECTION_LABELS.map((one) => ({
    label: one,
    abilities: listed.filter((ability) => labelOf(bases.get(ability.abilityId) ?? ability) === one),
  })).filter((section) => section.abilities.length > 0)
}
