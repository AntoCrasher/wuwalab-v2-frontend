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

/** v1's sections (abilityLedgerFormat groupOf), by genre, in page order. */
const SECTIONS: [string, number[]][] = [
  ['Intro / Outro', [4, OUTRO]],
  // a dodge counter is a basic attack's branch: it sits with them
  ['Basic Attack', [0, 5]],
  ['Heavy Attack', [1]],
  ['Resonance Skill', [2]],
  ['Resonance Liberation', [3]],
  ['Tune Break Skill', [13]],
  // an echo's skills, on its own page
  ['Echo Skill', [9]],
  ['Movement', [6, 7, 11]],
]

export type Section = { label: string; abilities: AbilityFrames[] }

/** Its section: the label /admin/abilities gave it, else its genre's. */
function labelOf(ability: AbilityFrames): string {
  const genre = genreOf(ability)
  if (ability.page?.section == null && ability.abilityId === JUMP_ID) {
    return 'Movement'
  }
  return ability.page?.section ?? SECTIONS.find(([, genres]) => genres.includes(genre))?.[0] ?? 'Other'
}

/**
 * The abilities a name filter keeps, in their sections (the genre ones in page order, a label of the admin's after
 * them as it first appears); a swap-in version another ability names is left out.
 */
export function sectionsOf(abilities: AbilityFrames[], query: string): Section[] {
  const needle = query.trim().toLowerCase()
  const shown = abilities.filter(
    (ability) => ability.linked !== true && (needle === '' || ability.name.toLowerCase().includes(needle)),
  )
  const custom = shown
    .map(labelOf)
    .filter((label) => !SECTIONS.some(([one]) => one === label) && label !== 'Other')
  const order = [...new Set([...SECTIONS.map(([one]) => one), ...custom, 'Other'])]
  return order
    .map((one) => ({ label: one, abilities: shown.filter((ability) => labelOf(ability) === one) }))
    .filter((section) => section.abilities.length > 0)
}
