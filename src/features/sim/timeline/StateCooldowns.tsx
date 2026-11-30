import type { CooldownAt } from '@/lib/sim/simCooldowns'
import './stateCooldowns.css'

/**
 * The state card's Cooldowns page, as v1's: every ability of the character that has a cooldown. One on cooldown (or
 * short of a charge) is bright with its time in bold; a ready one is dimmed with a dash. Charges, where it has
 * several, follow the name small and dim (`0/2`).
 */
export function StateCooldowns({ cooldowns }: { cooldowns: CooldownAt[] }) {
  if (cooldowns.length === 0) {
    return <div className="sim-state-empty">—</div>
  }
  return (
    <>
      <div className="sim-state-head">Abilities</div>
      {cooldowns.map((cooldown) => (
        <div key={cooldown.name} className={cooldown.left === null ? 'sim-kv is-ready' : 'sim-kv is-cooling'}>
          <span className="sim-kv-label">
            {cooldown.name}
            {cooldown.max > 1 && (
              <span className="sim-cd-charges">
                {cooldown.charges}/{cooldown.max}
              </span>
            )}
          </span>
          <span className="sim-kv-value">
            {cooldown.left === null ? '—' : `${cooldown.left.toFixed(1)}s`}
          </span>
        </div>
      ))}
    </>
  )
}
