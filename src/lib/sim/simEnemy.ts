import { percent, statsAt } from './simStats'
import type { SimTimeline } from './simTypes'

/** EAttributeType ids the backend's EnemyStats sends: level, DEF, then each resistance (Physical and Element1..6) */
const LEVEL = 1
const DEF = 10
const RESISTANCE = 28
const ELEMENTS = ['Physical', 'Glacio', 'Fusion', 'Electro', 'Aero', 'Spectro', 'Havoc']
/** the dummy's resistance to everything (out of 10000): only one off it is worth showing */
const USUAL_RESISTANCE = 2000

/** the Off-Tune gauge (WeaknessBuildUp) and its max */
const OFF_TUNE = 138
const OFF_TUNE_MAX = 139

/** The enemy's Off-Tune gauge and its max at the frame (a change on that frame counted), in the game's units. */
export function offTuneAt(stats: SimTimeline['enemyStats'], frame: number): { value: number; max: number } {
  const values = statsAt(stats ?? [], frame)
  return { value: values.get(OFF_TUNE) ?? 0, max: values.get(OFF_TUNE_MAX) ?? 0 }
}

/** The gauge's steps over the run: each change as frame and value, for the timeline's enemy lane. */
export function offTuneSteps(stats: SimTimeline['enemyStats']): { at: number; value: number }[] {
  return (stats ?? []).filter((one) => one.attribute === OFF_TUNE).map(({ at, value }) => ({ at, value }))
}

/**
 * The enemy's stats at the frame as name and shown value: its level, DEF, and each resistance that is not the usual
 * 20% (a buff's shred shows when its notify reaches the client).
 */
export function enemyStatLines(stats: SimTimeline['enemyStats'], frame: number): [string, string][] {
  const values = statsAt(stats ?? [], frame)
  const value = (id: number) => values.get(id)
  const shown = (id: number) => String(value(id) ?? '—')
  const resistances = ELEMENTS.flatMap((name, index): [string, string][] => {
    const resistance = value(RESISTANCE + index)
    return resistance === undefined || resistance === USUAL_RESISTANCE
      ? []
      : [[`${name} RES`, percent(resistance)]]
  })
  return [['Level', shown(LEVEL)], ['DEF', shown(DEF)], ...resistances]
}
