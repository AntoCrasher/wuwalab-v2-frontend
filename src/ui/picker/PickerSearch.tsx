import type { KeyboardEvent } from 'react'
import './slotPicker.css'

type Props = {
  placeholder: string
  query: string
  onQuery: (query: string) => void
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
}

/** A picker's search box, focused as the picker opens; its keys are the list's (`usePickKeys`). */
export function PickerSearch({ placeholder, query, onQuery, onKeyDown }: Props) {
  return (
    <label className="slot-picker-search">
      <span className="slot-picker-search-icon" aria-hidden="true">
        ⌕
      </span>
      <input
        type="search"
        autoFocus
        placeholder={placeholder}
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        onKeyDown={onKeyDown}
      />
    </label>
  )
}
