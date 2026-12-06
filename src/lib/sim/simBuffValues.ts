import type { FormulaValue, FormulaValues } from './simBuffTimeTypes'
import type { SimSpanRow, SimTimeline } from './simTypes'

const PERCENT = 100

/** A formula buff's value at the frame, as its effect text shows it: its last known one (the first before any). */
export function formulaValueAt(row: SimSpanRow, frame: number): number | null {
  const values = row.values ?? []
  const one = values.filter(([at]) => at <= frame + 1e-6).at(-1) ?? values[0]
  if (one === undefined || row.formula === undefined) {
    return null
  }
  return row.formula.unit === 'per10000' ? one[2] / PERCENT : one[2]
}

/** The stacks of a buff on the enemy at the frame (0 while it is off). */
function enemyStacks(timeline: SimTimeline, buff: number, frame: number): number {
  const row = timeline.enemyBuffs.find((one) => one.key.slice(one.key.indexOf(':') + 1) === String(buff))
  if (row === undefined || !row.spans.some(([start, stop]) => frame >= start && frame < stop)) {
    return 0
  }
  return (row.stacks ?? []).filter(([at]) => at <= frame + 1e-6).at(-1)?.[1] ?? 1
}

/** Whether the row's effect is in force at the frame: the enemy holds the stacks it asks for (one tier of several). */
export function inForce(row: SimSpanRow, frame: number, timeline: SimTimeline): boolean {
  const asked = (row.requires?.stacks ?? []).filter((one) => one.on === 'target')
  if (row.requires === undefined || asked.length === 0) {
    return true
  }
  const met = asked.map((one) => {
    const stacks = enemyStacks(timeline, one.buff, frame)
    return stacks >= one.min && stacks <= one.max
  })
  return row.requires.any
    ? met.some(Boolean) || asked.length < row.requires.stacks.length
    : met.every(Boolean)
}

function valued(rows: SimSpanRow[], values: Record<string, FormulaValue[]> | undefined): SimSpanRow[] {
  return rows.map((row) => {
    const own = values?.[row.key]
    return own === undefined ? row : { ...row, values: own }
  })
}

/** The timeline with its formula buffs at the values a stat change gave them (`/api/engine/evaluate`). */
export function withFormulaValues(timeline: SimTimeline, values: FormulaValues | undefined): SimTimeline {
  if (values === undefined) {
    return timeline
  }
  return {
    ...timeline,
    buffs: valued(timeline.buffs, values.buffs),
    teamBuffs: valued(timeline.teamBuffs ?? [], values.teamBuffs),
    enemyBuffs: valued(timeline.enemyBuffs, values.enemyBuffs),
  }
}
