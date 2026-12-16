import type { SiteCharacter } from '@/lib/siteCharacter'
import type { V1Action } from '@/lib/unmigrated'
import { V1Row } from './V1Row'

const HEADS: [string, string][] = [
  ['#', 'rot-th rot-th--num'],
  ['Character', 'rot-th'],
  ['Skill', 'rot-th'],
  ['SwapF', 'rot-th rot-th--frame'],
  ['CancelF', 'rot-th rot-th--frame'],
  ['Cancel', 'rot-th'],
  ['Notes', 'rot-th'],
]

type Props = { actions: V1Action[]; byId: Map<number, SiteCharacter> }

/** v1's action list on the sim's table: v1 keeps no times or damage by row. */
export function V1Table({ actions, byId }: Props) {
  return (
    <div className="rot-table-wrap rot-view v1-table">
      <div className="rot-header">
        {HEADS.map(([head, look]) => (
          <span key={head} className={look}>
            {head}
          </span>
        ))}
      </div>
      {actions.map((action, at) => (
        <V1Row key={at} action={action} byId={byId} />
      ))}
    </div>
  )
}
