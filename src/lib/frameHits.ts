import type { AbilityFrames, CharacterFrames, FrameHit } from './frameTypes'

/**
 * The admin frames as the tables read them: `hits` the ones that land (every count and total reads only these),
 * `offHits` the ones switched off by hand, listed where they would have landed to be switched back on, `touches` the
 * ones with no damage.
 */
export function withOffHits(frames: CharacterFrames): CharacterFrames {
  return { ...frames, abilities: frames.abilities.map(splitAbility) }
}

function splitAbility(ability: AbilityFrames): AbilityFrames {
  const listed = ability.hits ?? []
  const hits = listed.filter((hit) => hit.noDamage !== true)
  return {
    ...ability,
    hits: hits.filter((hit) => hit.lands !== false),
    offHits: hits.filter((hit) => hit.lands === false),
    touches: listed.filter((hit) => hit.noDamage === true),
  }
}

export type JccSpan = { start: number; end: number; on: boolean }

/** The JCC windows of every hit that lands, each on or off. */
export function jccSpans(ability: AbilityFrames): JccSpan[] {
  return allHits(ability)
    .filter((hit) => hit.lands !== false)
    .flatMap(({ jcc }) => (jcc?.spans ?? []).map(([start, end]) => ({ start, end, on: jcc?.on === true })))
}

/** Every hit of the ability, the off ones and the touches with no damage among them, in frame order. */
export function allHits(ability: AbilityFrames): FrameHit[] {
  const { hits = [], offHits = [], touches = [] } = ability
  return [...hits, ...offHits, ...touches].sort((a, b) => a.at - b.at)
}
