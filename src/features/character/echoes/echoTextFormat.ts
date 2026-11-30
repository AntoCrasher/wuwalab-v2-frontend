import type { CharacterFrames } from '@/lib/frameTypes'

/** every percentage the text names, in order, to two decimals ("242.40") */
export function textValues(text: string): string[] {
  return [...text.matchAll(/(\d+(?:\.\d+)?)%/g)].map((match) => Number(match[1]).toFixed(2))
}

/** the motion value of every simulated hit that has one, to two decimals; a hit dealt several times counts once */
export function hitValues(frames: CharacterFrames): string[] {
  const values = frames.abilities.flatMap((ability) =>
    (ability.hits ?? []).flatMap((hit) =>
      hit.mv === null || hit.mv === undefined ? [] : [hit.mv.toFixed(2)],
    ),
  )
  return [...new Set(values)]
}

/** the values of `from` that `among` does not have, each once */
export function unmatched(from: string[], among: string[]): string[] {
  return [...new Set(from)].filter((value) => !among.includes(value))
}
