import type { AbilityFrames, CharacterFrames, FrameHit } from './frameTypes'

/**
 * The admin frames as the tables read them: `hits` the ones that land (every count and total reads only these),
 * `offHits` the ones switched off by hand, listed where they would have landed to be switched back on.
 */
export function withOffHits(frames: CharacterFrames): CharacterFrames {
  return { ...frames, abilities: frames.abilities.map(splitAbility) }
}

function splitAbility(ability: AbilityFrames): AbilityFrames {
  const hits = ability.hits ?? []
  return {
    ...ability,
    hits: hits.filter((hit) => hit.lands !== false),
    offHits: hits.filter((hit) => hit.lands === false),
  }
}

/** Every hit of the ability, the off ones among them, in frame order. */
export function allHits(ability: AbilityFrames): FrameHit[] {
  return [...(ability.hits ?? []), ...(ability.offHits ?? [])].sort((a, b) => a.at - b.at)
}
