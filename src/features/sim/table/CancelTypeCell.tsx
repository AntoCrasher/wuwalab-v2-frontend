import type { ReactNode } from 'react'
import { CANCEL_LINES, cancelLabel } from '@/lib/sim/cancelNames'
import { CancelTag, DropdownMenu, Tooltip } from '@/ui'
import { frames as frameText } from '../simFormat'
import './cancelDrop.css'

type Props = {
  value: string | null
  options: string[]
  onPick: (type: string | null) => void
  /** a cancel that comes by itself (`autoCancelOf`: a short walk, an outranked echo); shown, never picked */
  auto?: string | null
  /** the cell's column: the cancel type's */
  column?: string
  /** by type (`none` for no cancel): the frame of the row it would hand over on by default */
  frames?: Record<string, number>
  /** the picked cancel did not happen: the next row started at or after the chain window (grayed, never removed) */
  missed?: boolean
  /** the type the chip shows in the picked one's place (`shownCancel`); the menu keeps the picked one */
  shown?: string | null
  /** what picking none is called in the menu; null: one must be picked */
  noneLine?: string | null
}

const AUTO_TIPS: Record<string, string> = {
  cancel: 'Automatic: the next ability outranks this echo and cuts it short. Set when in CancelF',
  walk: 'Automatic: a short walk ends what is left of this animation, so the next row can start',
}

/** By what the row's jump became (`RowData.jumpAs`). */
const JUMP_TIPS: Record<string, string> = {
  rcc: 'Roll cancel cancel: the land roll swallowed this jump, so it ended the skill and no jump played',
  jcc: 'Jump cancel cancel: the next row came out right after the jump press, on the ground, so no jump played',
}

const MISSED_TIP = 'This cancel did not happen: the next row started at or after the chain window'

const label = (type: string | null) => (type === null ? '—' : cancelLabel(type))

/** The engine's own cancel on a row with none picked: its chip in outline, with what it is. */
function AutoCancel({ type }: { type: string }) {
  return (
    <div className="rot-td rot-cdrop-col rot-col-canceltype">
      <Tooltip content={AUTO_TIPS[type] ?? 'Automatic'} hasHoverIndication={false}>
        <div className={`rot-cdrop rot-cancel-${type} is-auto`}>
          <span className="rot-cdrop-trigger">{label(type)}</span>
        </div>
      </Tooltip>
    </div>
  )
}

const noteOf = (shown: string | null, missed: boolean) =>
  missed ? MISSED_TIP : (JUMP_TIPS[shown ?? ''] ?? null)

/** The chip's note (its cancel did not happen, or its jump became an RCC or JCC); nothing over a chip that needs none. */
function Noted({ note, children }: { note: string | null; children: ReactNode }) {
  return note !== null ? (
    <Tooltip content={note} hasHoverIndication={false}>
      {children}
    </Tooltip>
  ) : (
    children
  )
}

type MenuProps = Pick<Props, 'value' | 'options' | 'onPick' | 'frames' | 'missed' | 'shown' | 'noneLine'>

/** What the menu lists: none unless one must be picked, the options, and a picked type no longer possible. */
function typesOf(value: string | null, options: string[], noneLine: string | null): (string | null)[] {
  const gone = value !== null && !options.includes(value) ? [value] : []
  return [...(noneLine === null ? [] : [null]), ...options, ...gone]
}

/**
 * A type's chip and its menu (Astryx `DropdownMenu`): each type its tag, what it is, and the frame it hands over on
 * by default. A picked type no longer possible stays listed so it can be taken off. Null: nothing to pick.
 */
export function TypeMenu({
  value,
  options,
  onPick,
  frames,
  missed = false,
  shown = value,
  noneLine = 'No cancel',
}: MenuProps) {
  const types = typesOf(value, options, noneLine)
  if (!types.some((type) => type !== null)) {
    return null
  }
  const items = types.map((type) => {
    const at = frames?.[type ?? 'none']
    return {
      id: type ?? 'none',
      icon: <CancelTag type={type} />,
      // the picked one's line is marked: its row in the menu is lit (`cancelDrop.css`)
      label: (
        <span className={`rot-cdrop-line rot-cancel-${type ?? 'none'}${type === value ? ' is-picked' : ''}`}>
          {type === null ? noneLine : (CANCEL_LINES[type] ?? label(type))}
        </span>
      ),
      endContent: at === undefined ? undefined : <span className="rot-cdrop-at">{frameText(at)}f</span>,
      onClick: () => onPick(type),
    }
  })
  const gray = missed && value !== null
  return (
    <DropdownMenu
      items={items}
      placement="below"
      alignment="start"
      menuWidth={250}
      menuMaxHeight={420}
      // without the press model's pointer-down: the chip's menu opens on a click and stays open
      renderTrigger={({ onPointerDown: _press, ...trigger }) => (
        <Noted note={noteOf(shown, gray)}>
          <div
            {...trigger}
            className={`rot-cdrop rot-cancel-${shown ?? 'none'}${gray ? ' is-missed' : ''}`}
            role="button"
            tabIndex={0}
          >
            <span className="rot-cdrop-trigger">{label(shown)}</span>
          </div>
        </Noted>
      )}
    />
  )
}

/**
 * The row's cancel type: the picked type a solid chip in its color, none a dim —; grayed when the cancel did not
 * happen. A row with none to pick shows nothing, as v1. The run ignores a type no longer possible and says so under
 * the row.
 */
export function CancelTypeCell({ auto = null, column = 'rot-col-canceltype', ...menu }: Props) {
  if (menu.value === null && auto !== null) {
    return <AutoCancel type={auto} />
  }
  return (
    <div className={`rot-td rot-cdrop-col ${column}`}>
      <TypeMenu {...menu} />
    </div>
  )
}
