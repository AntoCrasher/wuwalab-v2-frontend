import type { CSSProperties, ReactNode } from 'react'
import { Button, CharacterIcon } from '@/ui'
import type { Member } from '../simTeam'

type Props = { member: Member; sequence: number; open: boolean; onOpen: () => void; picker: ReactNode }

/** v1's echo row: the set loaded on the character, and its save / load / reset (echoes are not modeled yet). */
function EchoRow() {
  return (
    <div className="team-slot-echo-toggle">
      <span>Echo</span>
      <span className="echo-chevron" aria-hidden="true">
        ▾
      </span>
      <span className="echo-loaded-name">None</span>
      <span className="echo-slot-actions">
        <Button label="Save" variant="ghost" size="sm" isDisabled />
        <Button label="Load" variant="ghost" size="sm" isDisabled />
        <Button label="↺" variant="ghost" size="sm" className="build-reset-btn" isDisabled />
      </span>
    </div>
  )
}

/**
 * v1's filled team slot (team_picker.css): the character's color on the top edge, its portrait, its name in caps
 * (opens the picker) with the sequence chip (set on the Characters tab), the weapon with its rank, and the echo row.
 * Weapon and echoes are placeholders until they are modeled.
 */
export function TeamSlot({ member, sequence, open, onOpen, picker }: Props) {
  return (
    <div className="team-slot-wrap">
      <div className="team-slot" style={{ '--char-color': member.color } as CSSProperties}>
        <div className="team-slot-top">
          <div className="team-char-main">
            <span className="team-portrait">
              <CharacterIcon icon={member.icon} name={member.label} size={44} bare />
            </span>
            <div className="team-char-info">
              <div className="team-char-row">
                <button
                  type="button"
                  className="team-char-btn"
                  aria-haspopup="listbox"
                  aria-expanded={open}
                  onClick={onOpen}
                >
                  <span className="team-char-btn-name">{member.label}</span>
                </button>
                <span className="team-seq-chip">S{sequence}</span>
              </div>
              <div className="team-weapon-row">
                <span className="team-weapon-name-text is-placeholder">Weapon…</span>
                <span className="team-ref-chip">R1</span>
              </div>
            </div>
          </div>
        </div>
        <EchoRow />
      </div>
      {picker}
    </div>
  )
}

/** v1's empty slot: the whole card is the button, a well where the portrait would be. */
export function EmptySlot({
  slot,
  open,
  onOpen,
  picker,
}: {
  slot: number
  open: boolean
  onOpen: () => void
  picker: ReactNode
}) {
  return (
    <div className="team-slot-wrap">
      <div className="team-slot is-empty">
        <button
          type="button"
          className="team-slot-add"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={onOpen}
        >
          <span className="team-slot-add-well" aria-hidden="true">
            +
          </span>
          <span className="team-slot-add-text">
            <span className="team-slot-add-label">Add character</span>
            <span className="team-slot-add-sub">Team Slot {slot + 1}</span>
          </span>
        </button>
        <div className="team-slot-add-foot" aria-hidden="true" />
      </div>
      {picker}
    </div>
  )
}
