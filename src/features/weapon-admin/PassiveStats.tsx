import type { SimWeapon } from '@/lib/sim/simWeapons'
import { STAT_NAMES } from '@/lib/sim/statNames'
import { Button, GridSelect } from '@/ui'

type Stat = SimWeapon['passiveStats'][number]

const ATTRIBUTES = Object.entries(STAT_NAMES).map(([id, name]) => ({ value: id, label: name }))

/** ATK% (a ratio of the ATK base): what a new stat starts as, the most common opening stat */
const NEW_STAT: Stat = { attribute: 10007, placeholder: 0 }

type Props = { stats: Stat[]; placeholders: string[][]; onChange: (stats: Stat[]) => void }

/** A placeholder as the select names it: its number, and its value at R1 and R5 ("{0} · 12% … 24%"). */
function placeholderLabel(values: string[], index: number): string {
  const first = values[0] ?? ''
  const last = values.at(-1) ?? first
  return `{${index}} · ${first === last ? first : `${first} … ${last}`}`
}

/**
 * The passive's always-on stats, which the server applies and no client table holds (Emerald of Genesis's Energy
 * Regen): each an attribute and the description placeholder whose value at each rank it takes.
 */
export function PassiveStats({ stats, placeholders, onChange }: Props) {
  const slots = placeholders.map((values, index) => ({
    value: String(index),
    label: placeholderLabel(values, index),
  }))
  const set = (at: number, next: Stat) => onChange(stats.map((one, index) => (index === at ? next : one)))
  return (
    <div className="edit-field">
      <div className="wa-passive-head">
        <span className="ce-label">Passive stats</span>
        {placeholders.length > 0 && (
          <Button label="Add" variant="secondary" size="sm" onClick={() => onChange([...stats, NEW_STAT])} />
        )}
      </div>
      {stats.length === 0 && <span className="wa-none">None: the passive gives no always-on stat here</span>}
      {stats.map((stat, at) => (
        <div key={at} className="wa-passive-stat">
          <GridSelect
            label="Attribute"
            value={String(stat.attribute)}
            options={ATTRIBUTES}
            onChange={(value) => set(at, { ...stat, attribute: Number(value) })}
          />
          <GridSelect
            label="Placeholder"
            value={String(stat.placeholder)}
            options={slots}
            onChange={(value) => set(at, { ...stat, placeholder: Number(value) })}
          />
          <Button
            label="Remove"
            variant="ghost"
            size="sm"
            onClick={() => onChange(stats.filter((_, index) => index !== at))}
          />
        </div>
      ))}
    </div>
  )
}
