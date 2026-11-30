import { statLabel, tierText, type EchoOptions, type SubstatOption } from '@/lib/echo/echoOptions'
import type { EchoSlot, EchoSubstat } from '@/lib/echo/echoSet'
import { EchoChoice, type ChoiceItem } from './EchoChoice'

type Props = { slot: EchoSlot; at: number; options: EchoOptions; onSlot: (slot: EchoSlot) => void }

/** none: the first row of a substat's kind list, which empties it */
const NONE = 0

/** v1's tiers in four colored bands, pairs of tiers of eight (one each of four) */
function band(tier: number, tiers: number): number {
  return Math.min(4, Math.floor((tier * 4) / Math.max(1, tiers)) + 1)
}

/** the kinds a substat can be: none first, then each kind, those already on the echo listed but not picked */
function kindsOf(slot: EchoSlot, at: number, options: EchoOptions): ChoiceItem[] {
  const taken = slot.substats.flatMap((one, i) => (one === null || i === at ? [] : [one[0]]))
  return [
    { id: NONE, label: '—' },
    ...options.substats.map((one) => ({
      id: one.stat,
      label: statLabel(one.stat),
      // as a character already on the team: greyed, with why
      ...(taken.includes(one.stat) ? { disabled: true, meta: 'On this echo' } : {}),
    })),
  ]
}

/** a kind's rolls, lowest first, each in its band's color */
function tiersOf(option: SubstatOption): ChoiceItem[] {
  return option.tiers.map((_, tier) => ({
    id: tier,
    label: tierText(option, tier),
    tint: `var(--echo-tier-${band(tier, option.tiers.length)})`,
  }))
}

/**
 * One substat: its kind (a kind already on the echo is listed, not picked: no stat twice) and its roll, colored by
 * its tier's band. A new kind keeps the roll's place where it has one.
 */
export function SubstatRow({ slot, at, options, onSlot }: Props) {
  const sub = slot.substats[at] ?? null
  const option = sub === null ? undefined : options.substats.find((one) => one.stat === sub[0])
  const put = (next: EchoSubstat | null) =>
    onSlot({ ...slot, substats: slot.substats.map((one, i) => (i === at ? next : one)) })
  const kinds = kindsOf(slot, at, options)
  const tiers = option === undefined ? [] : tiersOf(option)
  const kind = (stat: number) => {
    const count = options.substats.find((one) => one.stat === stat)?.tiers.length ?? 1
    put(stat === NONE ? null : [stat, Math.min(sub?.[1] ?? 0, count - 1)])
  }
  return (
    <div
      className="echo-sub-row"
      data-band={sub === null || option === undefined ? undefined : band(sub[1], option.tiers.length)}
    >
      <EchoChoice
        label={sub === null ? null : statLabel(sub[0])}
        className="echo-sub-input"
        title="Substats"
        items={kinds}
        current={sub?.[0] ?? NONE}
        onPick={kind}
      />
      <EchoChoice
        label={sub === null || option === undefined ? null : tierText(option, sub[1])}
        className="echo-stat-val echo-sub-val"
        title="Rolls"
        items={tiers}
        current={sub?.[1] ?? null}
        onPick={(tier) => {
          if (sub !== null) {
            put([sub[0], tier])
          }
        }}
      />
    </div>
  )
}
