import { cooldownLine, type CooldownAt } from '@/lib/sim/simCooldowns'

/**
 * The state card's Cooldowns page, as v1's: every ability of the character that has a cooldown, the ones on cooldown
 * (or short of a charge) bright with their time and charges, the ready ones dimmed.
 */
export function StateCooldowns({ cooldowns }: { cooldowns: CooldownAt[] }) {
  if (cooldowns.length === 0) {
    return <div className="sim-state-empty">—</div>
  }
  return (
    <>
      <div className="sim-state-head">Abilities</div>
      {cooldowns.map((cooldown) => {
        const [name, left] = cooldownLine(cooldown)
        return (
          <div
            key={cooldown.name}
            className={cooldown.left === null ? 'sim-kv is-ready' : 'sim-kv is-cooling'}
          >
            <span className="sim-kv-label">{name}</span>
            <span className="sim-kv-value">{left}</span>
          </div>
        )
      })}
    </>
  )
}
