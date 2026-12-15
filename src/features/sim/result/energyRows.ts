import type { SimEnergy } from '@/lib/sim/simEnergy'

type Tone = 'ok' | 'short' | 'dim'

/** A line of the row's hover: its label, its figure, and whether it is why the build falls short. */
export type EnergyLine = { label: string; value: string; warn: boolean }

/** A member's row: its figures, what they say of the build, and the meter's widths and tick in percent. */
export type EnergyRow = {
  needs: string
  buffs: string
  build: string
  short: boolean
  note: string
  tone: Tone
  baseWidth: number
  echoWidth: number
  tickAt: number | null
  lines: EnergyLine[]
}

/** 100% Energy Regen in the engine's units, where the meter starts */
const FULL = 10000
const NONE = '—'

export const regenText = (units: number) => `${(units / 100).toFixed(1)}%`

type Cast = SimEnergy['casts'][number]

/** The Energy Regen that fills a cast's bar from its gains alone. */
const askOf = (cast: Cast) => (cast.base > 0 ? ((cast.cost - cast.flat) / cast.base) * FULL : 0)

/** With no echo Energy Regen needed: the cast that asks the most. The first is filled by the start's Energy. */
function hungriest(casts: Cast[]): Cast | undefined {
  const later = casts.length > 1 ? casts.slice(1) : casts
  return later.reduce<Cast | undefined>(
    (most, cast) => (most === undefined || askOf(cast) > askOf(most) ? cast : most),
    undefined,
  )
}

/** What the Liberations ask: in all (null: no Energy Regen fills them) and of the echoes' stats. */
function askedOf(energy: SimEnergy, total: number, base: number): { needs: number | null; echoes: number } {
  if (energy.needed === null) {
    return { needs: null, echoes: 0 }
  }
  const echoes = Math.max(0, total + energy.needed - base)
  if (energy.deciding !== null && echoes > 0) {
    return { needs: base + echoes, echoes }
  }
  const ask = Math.max(0, ...energy.casts.slice(1).map(askOf))
  return { needs: Math.max(FULL, Math.min(base, ask)), echoes: 0 }
}

function noteOf(needs: number | null, echoes: number, total: number): { note: string; tone: Tone } {
  if (needs === null) {
    return { note: 'no Regen pays for it', tone: 'short' }
  }
  if (total < needs) {
    return { note: `${regenText(needs - total)} short`, tone: 'short' }
  }
  return echoes === 0
    ? { note: 'no echo ER needed', tone: 'dim' }
    : { note: `+${regenText(total - needs)} spare`, tone: 'ok' }
}

/**
 * A member's row (v1's `energyRows`): its hungriest Liberation against the build it wears. The meter runs from 100%
 * to the row's own highest figure and a fifth of the span more. Null: it casts nothing that costs Energy.
 */
export function energyRow(energy: SimEnergy, worn: number): EnergyRow | null {
  const cast = energy.deciding === null ? hungriest(energy.casts) : energy.casts[energy.deciding]
  if (cast === undefined) {
    return null
  }
  const total = cast.rate
  const base = total - worn
  const { needs, echoes } = askedOf(energy, total, base)
  const top = Math.max(FULL * 1.1, base, needs ?? 0, total)
  const span = (top - FULL) * 1.2
  const at = (value: number) => Math.max(0, Math.min(100, ((value - FULL) / span) * 100))
  const said = noteOf(needs, echoes, total)
  const short = said.tone === 'short'
  const needsText = needs === null ? NONE : regenText(needs)
  return {
    needs: needsText,
    buffs: energy.buffs === null ? NONE : regenText(energy.buffs),
    build: regenText(total),
    short,
    ...said,
    baseWidth: at(base),
    echoWidth: Math.max(0, at(total) - at(base)),
    tickAt: needs === null ? null : at(needs),
    lines: [
      { label: 'Without echoes', value: regenText(base), warn: false },
      {
        label: 'Echoes must add',
        value: needs === null ? NONE : `+${regenText(echoes)}`,
        warn: needs === null,
      },
      { label: 'Needs', value: needsText, warn: false },
      { label: 'Build’s echoes', value: `+${regenText(worn)}`, warn: short },
      { label: 'Build', value: regenText(total), warn: short },
      { label: 'Liberations', value: String(energy.casts.length), warn: false },
    ],
  }
}
