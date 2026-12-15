import { ROLL_CAP } from './rotationFigures'

/** The most ER rolls a member asks, amber past the cap; ∞: no Energy Regen fills a cast. */
export function RollsCell({ rolls }: { rolls: number | null }) {
  const text = rolls === null ? '—' : rolls === Infinity ? '∞' : rolls
  return (
    <span className={rolls !== null && rolls > ROLL_CAP ? 'lookup-mono lookup-edited' : 'lookup-mono'}>
      {text}
    </span>
  )
}
