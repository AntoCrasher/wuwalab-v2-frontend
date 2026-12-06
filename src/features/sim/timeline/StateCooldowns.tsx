import type { CooldownAt } from '@/lib/sim/simCooldowns'
import './stateCooldowns.css'

/** One cooldown: bright with its time in bold while it runs, dimmed with a dash when ready; charges as `0/2`. */
function Line({ cooldown }: { cooldown: CooldownAt }) {
  return (
    <div className={cooldown.left === null ? 'sim-kv is-ready' : 'sim-kv is-cooling'}>
      <span className="sim-kv-label">
        {cooldown.name}
        {cooldown.max > 1 && (
          <span className="sim-cd-charges">
            {cooldown.charges}/{cooldown.max}
          </span>
        )}
      </span>
      <span className="sim-kv-value">{cooldown.left === null ? '—' : `${cooldown.left.toFixed(1)}s`}</span>
    </div>
  )
}

type Props = { cooldowns: CooldownAt[]; buffs: CooldownAt[] }

/** The state card's Cooldowns page, as v1's: the character's abilities that have a cooldown, then its buffs'. */
export function StateCooldowns({ cooldowns, buffs }: Props) {
  if (cooldowns.length === 0 && buffs.length === 0) {
    return <div className="sim-state-empty">—</div>
  }
  return (
    <>
      <div className="sim-state-head">Abilities</div>
      {cooldowns.map((cooldown) => (
        <Line key={cooldown.name} cooldown={cooldown} />
      ))}
      {buffs.length > 0 && <div className="sim-state-head">Buffs</div>}
      {buffs.map((cooldown) => (
        <Line key={cooldown.name} cooldown={cooldown} />
      ))}
    </>
  )
}
