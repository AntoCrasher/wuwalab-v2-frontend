import type { ReactNode } from 'react'
import { DropdownMenu, Tooltip } from '@/ui'
import { frames as frameText } from '../simFormat'
import './cancelDrop.css'

type Props = {
  value: string | null
  options: string[]
  onPick: (type: string | null) => void
  /** a cancel the engine made by itself (`walk`: a short walk ends the cast's leftover animation); shown, never picked */
  auto?: string | null
  /** the cell's column: the cancel type's */
  column?: string
  /** by type (`none` for no cancel): the frame of the row it would hand over on by default */
  frames?: Record<string, number>
  /** the picked cancel did not happen: the next row started at or after the chain window (grayed, never removed) */
  missed?: boolean
  /** what picking none is called in the menu */
  noneLine?: string
}

const LABELS: Record<string, string> = {
  cancel: 'CANCEL',
  icancel: 'ICANCEL',
  dash: 'DASH',
  idash: 'IDASH',
  jump: 'JUMP',
  ijump: 'IJUMP',
  buffer: 'BUFFER',
  hold: 'HOLD',
  spread: 'SPREAD',
  snip: 'SNIP',
  walk: 'WALK',
}

/** what each type is, in the menu (Anton's wording for the cancels, 2026-12-08) */
const LINES: Record<string, string> = {
  cancel: 'Normal Cancel',
  icancel: 'Instant Cancel',
  dash: 'Dash Cancel',
  idash: 'Instant Dash Cancel',
  jump: 'Jump Cancel',
  ijump: 'Instant Jump Cancel',
  buffer: 'Hold the key through the swap',
  hold: 'Keep the key down',
  spread: 'Two taps',
  snip: 'Three taps',
}

const AUTO_TIPS: Record<string, string> = {
  walk: 'Automatic: a short walk ends what is left of this animation, so the next row can start',
}

const MISSED_TIP = 'This cancel did not happen: the next row started at or after the chain window'

const label = (type: string | null) => (type === null ? '—' : (LABELS[type] ?? type.toUpperCase()))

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

/** A type as the menu and the skill cell show it: its tag in its color (none: a dashed blank one). */
export function TypeTag({ type }: { type: string | null }) {
  return (
    <span className={`rot-cdrop-tag rot-cancel-${type ?? 'none'}`}>
      {type === null ? 'NONE' : label(type)}
    </span>
  )
}

/** The chip's note when its cancel did not happen; nothing over a chip that needs none. */
function Missed({ on, children }: { on: boolean; children: ReactNode }) {
  return on ? (
    <Tooltip content={MISSED_TIP} hasHoverIndication={false}>
      {children}
    </Tooltip>
  ) : (
    children
  )
}

type MenuProps = Pick<Props, 'value' | 'options' | 'onPick' | 'frames' | 'missed' | 'noneLine'>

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
  noneLine = 'No cancel',
}: MenuProps) {
  const types = [null, ...options, ...(value !== null && !options.includes(value) ? [value] : [])]
  if (types.length === 1) {
    return null
  }
  const items = types.map((type) => {
    const at = frames?.[type ?? 'none']
    return {
      id: type ?? 'none',
      icon: <TypeTag type={type} />,
      // the picked one's line is marked: its row in the menu is lit (`cancelDrop.css`)
      label: (
        <span className={`rot-cdrop-line rot-cancel-${type ?? 'none'}${type === value ? ' is-picked' : ''}`}>
          {type === null ? noneLine : (LINES[type] ?? label(type))}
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
        <Missed on={gray}>
          <div
            {...trigger}
            className={`rot-cdrop rot-cancel-${value ?? 'none'}${gray ? ' is-missed' : ''}`}
            role="button"
            tabIndex={0}
          >
            <span className="rot-cdrop-trigger">{label(value)}</span>
          </div>
        </Missed>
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
