import { useRef, useState } from 'react'
import { gameImage } from '@/lib/echoRosterTypes'
import { PickerSearch } from '../picker/PickerSearch'
import { useClickAway } from '../picker/useClickAway'
import { usePickKeys } from '../picker/usePickKeys'

/** A row of a field's list: its text, what is said beside it, its icon; a disabled one is listed but not picked. */
export type ChoiceItem = {
  id: number
  label: string
  meta?: string
  icon?: string | null
  disabled?: boolean
  tint?: string
}

type Props = {
  /** what the field shows; null: nothing picked */
  label: string | null
  className: string
  /** the list's name, read out by screen readers and shown in the search box */
  title: string
  items: ChoiceItem[]
  current: number | null
  onPick: (id: number) => void
}

export function ChoiceIcon({ icon }: { icon: string | null }) {
  return icon === null ? (
    <span className="echo-icon" aria-hidden="true" />
  ) : (
    <img className="echo-icon" src={gameImage(icon)} alt="" />
  )
}

type OptionProps = {
  item: ChoiceItem
  current: boolean
  active: boolean
  onHover: () => void
  onPick: () => void
}

function ChoiceOption({ item, current, active, onHover, onPick }: OptionProps) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={current}
      aria-disabled={item.disabled === true}
      className={[
        'slot-picker-opt echo-choice-opt',
        active ? 'is-active' : '',
        item.disabled === true ? 'is-disabled' : '',
      ].join(' ')}
      onMouseEnter={onHover}
      onClick={item.disabled === true ? undefined : onPick}
    >
      {item.icon !== undefined && <ChoiceIcon icon={item.icon} />}
      <span className="slot-picker-name" style={item.tint === undefined ? undefined : { color: item.tint }}>
        {item.label}
      </span>
      {item.meta !== undefined && <span className="slot-picker-meta">{item.meta}</span>}
    </button>
  )
}

export type ChoiceListProps = Omit<Props, 'label' | 'className'> & { onClose: () => void }

/**
 * The open list: a search on top, the first match active (Enter picks it, the arrows move, Escape closes). The echo
 * fields open it, and so do the echo set lists (Load, the Echo Sets page's main echo).
 */
export function ChoiceList({ title, items, current, onPick, onClose }: ChoiceListProps) {
  const [query, setQuery] = useState('')
  const box = useRef<HTMLDivElement>(null)
  useClickAway(box, onClose)
  const list = items.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()))
  const keys = usePickKeys({
    current,
    box,
    ids: list.map((item) => item.id),
    usable: (index) => list[index]?.disabled !== true,
    onPick: (index) => {
      const item = list[index]
      if (item !== undefined) {
        onPick(item.id)
      }
    },
    onClose,
  })
  return (
    <div ref={box} className="slot-picker echo-choice" role="listbox" aria-label={title}>
      <PickerSearch
        placeholder={`Search ${title.toLowerCase()}`}
        query={query}
        onQuery={setQuery}
        onKeyDown={keys.onKeyDown}
      />
      <div className="slot-picker-list">
        {list.length === 0 && <p className="slot-picker-empty">Nothing matches.</p>}
        {list.map((item, index) => (
          <ChoiceOption
            key={item.id}
            item={item}
            current={item.id === current}
            active={index === keys.active}
            onHover={() => keys.setActive(index)}
            onPick={() => onPick(item.id)}
          />
        ))}
      </div>
    </div>
  )
}

/** A field of an echo card as v1's text-like select: its text alone; a press opens its list under the card. */
export function EchoChoice({ label, className, title, items, current, onPick }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className={label === null ? `echo-text is-empty ${className}` : `echo-text ${className}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {label ?? '—'}
      </button>
      {open && (
        <ChoiceList
          title={title}
          items={items}
          current={current}
          onPick={(id) => {
            setOpen(false)
            onPick(id)
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
