import { Button, Select, TextInput, Tooltip } from '@/ui'
import { TEAM_SIZE_TYPES, teamSizeType, type HubRotation } from './simHubFormat'
import type { HubRename } from './useHubRename'

const EXTRA_INFO_MAX = 120

type Props = { rotation: HubRotation; types: string[]; busy: boolean; rename: HubRename }

/** The type: a team of one or two shows its own, locked; a full team is not offered Solo or Duo. */
function RenameType({ rotation, types, busy, rename }: Props) {
  const bySize = teamSizeType(rotation)
  const offered = types.filter((type) => !TEAM_SIZE_TYPES.includes(type) || type === bySize)
  const select = (
    <span className="hubr-rename-type">
      <Select
        label="Rotation type"
        isLabelHidden
        size="sm"
        options={[{ value: '', label: 'No type' }, ...offered.map((type) => ({ value: type, label: type }))]}
        value={bySize ?? rename.draftType}
        isDisabled={busy || bySize !== null}
        onChange={(value) => rename.setDraftType(value)}
      />
    </span>
  )
  return bySize === null ? (
    select
  ) : (
    <Tooltip content="Set by the team: one member is Solo, two are Duo">{select}</Tooltip>
  )
}

/** v1's HubRowRename: a row's type and its extra info, saved without recalculating. */
export function HubRowRename({ rotation, types, busy, rename }: Props) {
  return (
    <span
      className="hubr-rename"
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          void rename.saveRename(rotation.id)
        }
        if (event.key === 'Escape') {
          rename.setEditingId(null)
        }
      }}
    >
      <RenameType rotation={rotation} types={types} busy={busy} rename={rename} />
      <span className="hubr-rename-tag">
        <TextInput
          label="Extra info"
          isLabelHidden
          size="sm"
          hasAutoFocus
          placeholder="Extra info, e.g. 5 Lib 3 Forte"
          value={rename.draftTag}
          isDisabled={busy}
          onChange={(next) => rename.setDraftTag(next.slice(0, EXTRA_INFO_MAX))}
        />
      </span>
      <Button size="sm" label="Save" isDisabled={busy} onClick={() => void rename.saveRename(rotation.id)} />
      <Button size="sm" label="Cancel" isDisabled={busy} onClick={() => rename.setEditingId(null)} />
    </span>
  )
}
