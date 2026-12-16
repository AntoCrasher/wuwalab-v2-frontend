import type { CSSProperties } from 'react'
import { cancelLabel } from '@/lib/sim/cancelNames'
import type { SiteCharacter } from '@/lib/siteCharacter'
import type { V1Action, V1Cancel } from '@/lib/unmigrated'
import { Badge } from '@/ui'
import { MarkerRow } from '../table/MarkerRow'
import { notesOf, tagOf } from './v1Actions'

function Cancel({ cancel }: { cancel: V1Cancel }) {
  const { type, label } = tagOf(cancel)
  return (
    <div className={`rot-cdrop rot-cancel-${type}`}>
      <span className="rot-cdrop-trigger">{label ?? cancelLabel(type)}</span>
    </div>
  )
}

type Props = { action: V1Action; byId: Map<number, SiteCharacter> }

/** One of v1's actions as a row of the sim's table: who, what, the frames set by hand, its cancel. */
export function V1Row({ action, byId }: Props) {
  if (action.marker !== null) {
    return <MarkerRow marker={action.marker === 'loopStart' ? 'start' : 'end'} />
  }
  const who = action.characterId === null ? undefined : byId.get(action.characterId)
  const lib = action.name.startsWith('Liberation') ? ' rot-row--lib' : ''
  return (
    <div className={`rot-row${lib}`} style={{ '--char-color': who?.color } as CSSProperties}>
      <div className="rot-td rot-col-num">{action.n}</div>
      <div className="rot-td rot-col-char">
        <span className="rot-char-name">{who?.railName ?? '—'}</span>
      </div>
      <div className="rot-td rot-col-skill rot-view-skill">
        <span className="rot-view-name">{action.name}</span>
        {action.kind === 'echo' && <Badge variant="neutral" label="echo" />}
        {action.missing && <Badge variant="error" label="missing" />}
      </div>
      <div className="rot-td rot-col-frame rot-view-frame">{action.swapFrame}</div>
      <div className="rot-td rot-col-frame rot-view-frame">{action.cancelFrame}</div>
      <div className="rot-td rot-cdrop-col rot-col-canceltype">
        {action.cancel !== null && <Cancel cancel={action.cancel} />}
      </div>
      <div className="rot-td v1-notes">{notesOf(action).join(' · ')}</div>
    </div>
  )
}
