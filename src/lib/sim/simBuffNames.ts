import { renderEffect } from '../buffEffect'
import type { BuffNames } from '../buffTypes'
import type { BuffHolder } from './simBuffTimeTypes'
import { effectCooldownAt, nextPeriodAt } from './simBuffTimes'
import { formulaValueAt, inForce } from './simBuffValues'
import { gameFrame, type SimSpanRow, type SimTimeline } from './simTypes'

/** The buff id of a buff row (`character:buffId`). */
export function buffIdOf(row: SimSpanRow): string {
  return row.key.slice(row.key.indexOf(':') + 1)
}

const ENEMY_EFFECT = 'enemy_effect'
const NO_EFFECT_COLOR = '#8c8f99'

function named(rows: SimSpanRow[], names: BuffNames): SimSpanRow[] {
  return rows.map((row): SimSpanRow => {
    const one = names[buffIdOf(row)]
    return one === undefined
      ? row
      : {
          ...row,
          label: one.name,
          effect: { text: one.effect, max: one.max },
          source: one.source,
          category: one.category ?? null,
          ...(one.category === ENEMY_EFFECT ? { effectColor: one.color ?? NO_EFFECT_COLOR } : {}),
        }
  })
}

/** The timeline with each buff named as the buff catalog has it (its id until named), its effect attached. */
export function namedBuffs(timeline: SimTimeline, names: BuffNames): SimTimeline {
  return {
    ...timeline,
    buffs: named(timeline.buffs, names),
    teamBuffs: named(timeline.teamBuffs ?? [], names),
    enemyBuffs: named(timeline.enemyBuffs, names),
    effectCooldowns: (timeline.effectCooldowns ?? []).map((one) => {
      const name = names[one.buff]?.name
      return name === undefined ? one : { ...one, label: name }
    }),
  }
}

/** The buff's stack count at the frame: its last change at or before it (1 before any is known). */
export function stacksAt(row: SimSpanRow, frame: number): number {
  let stacks = 1
  for (const [at, count] of row.stacks ?? []) {
    if (at > frame) {
      break
    }
    stacks = count
  }
  return stacks
}

/** A buff on at a frame, as the state card lists it. */
export type ActiveBuff = {
  id: string
  name: string | null
  /** who holds it (Player, Team) or put it on the enemy (Enemy) */
  character: number
  effect: string
  stacks: number
  max: number
  /**
   * game clock frames left on its timer (a time stop pauses buffs: `buffs-cooldowns.md` 1.4), counting down from its
   * duration whether or not something removes it sooner; null when it has no timer
   */
  left: number | null
  /** its ongoing rule holds (an on-field-only copy is inactive while its holder is off field) */
  active: boolean
  /** who gave it: a shared copy's or a hand-on's giver, the team's or the enemy's applier; else its holder */
  by: number
  /** the buff catalog's source, once named */
  source: string | null
  /** an enemy effect's own color */
  color: string | null
  category: string | null
  /** frames left on its effect's own cooldown (ExtraEffectCD); null when ready or it has none */
  cooldown: number | null
  /** frames until its next period; null when it runs none */
  next: number | null
}

/** Whether the buff's ongoing rule held at the frame: its last change at or before it (active before any). */
function activeOf(row: SimSpanRow, frame: number): boolean {
  return (row.active ?? []).filter(([at]) => at <= frame + 1e-6).at(-1)?.[1] ?? true
}

/** The buff's timer at the frame: its last setting at or before it, run down on the game clock; null for none. */
function timerAt(row: SimSpanRow, frame: number, stops: [number, number][]): number | null {
  const set = (row.timers ?? []).filter(([at]) => at <= frame + 1e-6).at(-1)
  if (set === undefined || set[1] === null) {
    return null
  }
  return Math.max(0, set[1] - (gameFrame(frame, stops) - gameFrame(set[0], stops)))
}

/** The rows' buffs on at the frame, with their effect at the stacks they have then; `holder`: who holds the rows. */
export function activeAt(
  rows: SimSpanRow[],
  frame: number,
  timeline: SimTimeline,
  holder: BuffHolder,
): ActiveBuff[] {
  const stops = timeline.stops
  return rows.flatMap((row) => {
    const span = row.spans.find(([start, stop]) => frame >= start && frame < stop)
    if (span === undefined || !inForce(row, frame, timeline)) {
      return []
    }
    const stacks = stacksAt(row, frame)
    // a negative status's limit at the frame (a kit can raise it), else the buff row's own
    const max = (row.limits ?? []).filter(([at]) => at <= frame + 1e-6).at(-1)?.[1] ?? row.effect?.max ?? 1
    const id = buffIdOf(row)
    const place = { holder, character: row.character, buff: Number(id) }
    return [
      {
        id,
        name: row.label === id ? null : row.label,
        character: row.character,
        effect:
          row.effect === undefined
            ? ''
            : renderEffect(row.effect.text, stacks, max, formulaValueAt(row, frame)),
        stacks,
        max,
        left: timerAt(row, frame, stops),
        active: activeOf(row, frame),
        by: row.instigator ?? row.by ?? row.character,
        source: row.source ?? null,
        color: row.effectColor ?? null,
        category: row.category ?? null,
        cooldown: effectCooldownAt(timeline, place, frame),
        next: nextPeriodAt(timeline, place, frame, span[1]),
      },
    ]
  })
}

/** FormationPolicy SharedByFormation: each member holds a copy, so the card lists it on the Team page. */
const SHARED = 1

/** A buff on a character that the team shares (its copy is on every member). */
export function isShared(row: SimSpanRow): boolean {
  return row.formation === SHARED
}
