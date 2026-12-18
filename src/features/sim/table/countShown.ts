import type { SimCast } from '@/lib/sim/simTypes'

const COUNTED = /^(\D+)(\d+)$/

/** The variant a row's casts played by their count (`blades2`), whatever was picked; null: none of them counts. */
export function playedVariant(casts: readonly SimCast[]): string | null {
  const played = casts.find((cast) => typeof cast.played === 'number')?.played
  return played === undefined ? null : `blades${played}`
}

/** The variants a row can pick: a counted one (`blades3`) only up to the count its cast began with. */
export function withinCount(options: string[], casts: readonly SimCast[]): string[] {
  const available = casts.find((cast) => typeof cast.available === 'number')?.available
  if (available === undefined) {
    return options
  }
  return options.filter((option) => {
    const count = COUNTED.exec(option)?.[2]
    return count === undefined || Number(count) <= available
  })
}
