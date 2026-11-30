import { useUrlParam } from '@/ui'
import type { SimResult } from '@/lib/sim/simTypes'
import type { Member } from '../simTeam'
import { ResultLine } from './ResultLine'
import { damageText, timeText } from './resultFormat'
import './simResult.css'

const MISC = 'misc'

type Props = { result: SimResult; team: Member[] }

/** v1's breakdown as lines: the run's total, DPS and time, then each member's damage, share and time on field. */
export function SimResultCard({ result, team }: Props) {
  const [open, setOpen] = useUrlParam<string>('result', '')
  const toggle = (key: string) => () => setOpen(open === key ? '' : key)
  return (
    <section className="sim-result">
      <div className="sim-result-head">
        <span className="sim-result-fact">
          Total <b>{damageText(result.totalDamage)}</b>
        </span>
        <span className="sim-result-fact">
          DPS <b>{damageText(result.dps)}</b>
        </span>
        <span className="sim-result-fact">
          Time <b>{timeText(result.durationFrames)}</b>
        </span>
      </div>
      {result.members.map((line) => {
        const member = team.find((one) => one.id === line.character)
        const key = String(line.character)
        return (
          <ResultLine
            key={key}
            color={member?.color ?? 'var(--text-dim)'}
            name={member?.label ?? key}
            line={line}
            extra={<span className="wl-dim"> · {timeText(line.fieldFrames)}</span>}
            open={open === key}
            onToggle={toggle(key)}
          />
        )
      })}
      {result.misc !== null && (
        <ResultLine
          color="var(--purple)"
          name="Misc"
          line={result.misc}
          open={open === MISC}
          onToggle={toggle(MISC)}
        />
      )}
    </section>
  )
}
