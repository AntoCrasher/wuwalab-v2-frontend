/** A stat line: its name and its figure (both null: an empty substat slot). */
export type SampleStat = { label: string | null; value: string | null }

/** One echo's fields as text. */
export type SampleEcho = {
  cost: number
  sonata: string
  main: SampleStat
  secondary: SampleStat
  substats: SampleStat[]
}

const stat = (label: string, value: string): SampleStat => ({ label, value })
const EMPTY: SampleStat = { label: null, value: null }
const SONATA = 'Song of Feathered Trace'
const CRIT = [stat('Crit. DMG', '15.0%'), stat('Crit. Rate', '7.5%')]

/**
 * A v1 set as the text the five cards stand in with until sonatas and stats are modeled (Anton, 2026-11-29: real
 * text, so the layout can be judged against v1's). Nothing reads these as stats.
 */
export const SAMPLE_SET: SampleEcho[] = [
  {
    cost: 4,
    sonata: SONATA,
    main: stat('Crit. DMG', '44.0%'),
    secondary: stat('ATK', '150'),
    substats: [...CRIT, stat('Heavy DMG', '8.6%'), stat('ATK%', '8.6%'), stat('ATK', '40')],
  },
  {
    cost: 3,
    sonata: SONATA,
    main: stat('Havoc DMG', '30.0%'),
    secondary: stat('ATK', '100'),
    substats: [...CRIT, stat('Heavy DMG', '8.6%'), stat('ATK%', '8.6%'), stat('ATK', '40')],
  },
  {
    cost: 3,
    sonata: SONATA,
    main: stat('Havoc DMG', '30.0%'),
    secondary: stat('ATK', '100'),
    substats: [...CRIT, EMPTY, stat('Energy Regen', '9.2%'), stat('Basic DMG', '8.6%')],
  },
  {
    cost: 1,
    sonata: SONATA,
    main: stat('ATK%', '18.0%'),
    secondary: stat('HP', '2280'),
    substats: [...CRIT, stat('HP%', '8.6%'), stat('HP', '430'), stat('Skill DMG', '8.6%')],
  },
  {
    cost: 1,
    sonata: SONATA,
    main: stat('ATK%', '18.0%'),
    secondary: stat('HP', '2280'),
    substats: [...CRIT, stat('DEF%', '10.9%'), stat('DEF', '50'), stat('Liberation DMG', '8.6%')],
  },
]
