import type { SimTimeline } from './simTypes'

/** EAttributeType ids the backend's EnemyStats sends: level, DEF, then each resistance (Physical and Element1..6) */
const LEVEL = 1
const DEF = 10
const RESISTANCE = 28
const ELEMENTS = ['Physical', 'Glacio', 'Fusion', 'Electro', 'Aero', 'Spectro', 'Havoc']
/** the dummy's resistance to everything (out of 10000): only one off it is worth showing */
const USUAL_RESISTANCE = 2000
/** the game's percentages are out of 10000 */
const PERCENT = 100

/** The enemy's stats as name and shown value: its level, DEF, and each resistance that is not the usual 20%. */
export function enemyStatLines(stats: SimTimeline['enemyStats']): [string, string][] {
  const value = (id: number) => stats?.find((one) => one.attribute === id)?.value
  const shown = (id: number) => String(value(id) ?? '—')
  const resistances = ELEMENTS.flatMap((name, index): [string, string][] => {
    const resistance = value(RESISTANCE + index)
    return resistance === undefined || resistance === USUAL_RESISTANCE
      ? []
      : [[`${name} RES`, `${resistance / PERCENT}%`]]
  })
  return [['Level', shown(LEVEL)], ['DEF', shown(DEF)], ...resistances]
}
