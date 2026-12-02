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
/** the gauge's units per shown point (v1: 392000 is 39.20) */
const OFF_TUNE_UNIT = 10000

/** The enemy's Off-Tune gauge and its max at the frame (a change on that frame counted), in the game's units. */
export function offTuneAt(stats: SimTimeline['enemyStats'], frame: number): { value: number; max: number } {
  const values = statsAt(stats ?? [], frame)
  return { value: values.get(OFF_TUNE) ?? 0, max: values.get(OFF_TUNE_MAX) ?? 0 }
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
  const offTune = offTuneAt(stats, frame)
  const gauge: [string, string][] =
    offTune.max > 0
      ? [
          [
            'Off-Tune',
            `${(offTune.value / OFF_TUNE_UNIT).toFixed(2)} / ${(offTune.max / OFF_TUNE_UNIT).toFixed(2)}`,
          ],
        ]
      : []
  return [['Level', shown(LEVEL)], ['DEF', shown(DEF)], ...resistances, ...gauge]
}
