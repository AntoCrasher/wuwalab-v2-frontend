import type { CSSProperties, ReactNode, RefObject } from 'react'
import { Button, CharacterIcon } from '@/ui'
import type { Member } from '../simTeam'
import { SequenceStrip } from './SequenceStrip'
import { useSequenceList } from './useSequenceList'

type Props = {
  member: Member
  sequence: number
  open: boolean
  onOpen: () => void
  picker: ReactNode
  /** its S chip opens the sequence strip under the card */
  onSequence: (sequence: number) => void
}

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

type InfoProps = {
  label: string
  sequence: number
  open: boolean
  onOpen: () => void
  strip: boolean
  onStrip: () => void
  chipRef: RefObject<HTMLButtonElement | null>
}

/** The name (opens the picker) with the sequence chip (opens the strip), then the weapon with its rank. */
function CharInfo({ label, sequence, open, onOpen, strip, onStrip, chipRef }: InfoProps) {
  return (
    <div className="team-char-info">
      <div className="team-char-row">
        <button
          type="button"
          className="team-char-btn"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={onOpen}
        >
          <span className="team-char-btn-name">{label}</span>
        </button>
        <button
          type="button"
          ref={chipRef}
          className="team-seq-chip"
          aria-haspopup="listbox"
          aria-expanded={strip}
          onClick={onStrip}
        >
          S{sequence}
        </button>
      </div>
      <div className="team-weapon-row">
        <span className="team-weapon-name-text is-placeholder">Weapon…</span>
        <span className="team-ref-chip">R1</span>
      </div>
    </div>
  )
}

/**
 * v1's filled team slot (team_picker.css): the character's color on the top edge, its portrait, its name in caps
 * (opens the picker) with the sequence chip (opens the sequence strip), the weapon with its rank, and the echo row.
 * Weapon and echoes are placeholders until they are modeled.
 */
export function TeamSlot({ member, sequence, open, onOpen, picker, onSequence }: Props) {
  const list = useSequenceList()
  return (
    <div className="team-slot-wrap">
      <div className="team-slot" style={{ '--char-color': member.color } as CSSProperties}>
        <div className="team-slot-top">
          <div className="team-char-main">
            <span className="team-portrait">
              <CharacterIcon icon={member.icon} name={member.label} size={44} bare />
            </span>
            <CharInfo
              label={member.label}
              sequence={sequence}
              open={open}
              onOpen={onOpen}
              strip={list.anchor !== null}
              onStrip={list.toggle}
              chipRef={list.chip}
            />
          </div>
        </div>
        <EchoRow />
      </div>
      {list.anchor !== null && (
        <SequenceStrip
          color={member.color}
          label={member.label}
          sequence={sequence}
          anchor={list.anchor}
          onPick={(next) => {
            onSequence(next)
            list.close()
          }}
          onClose={list.close}
        />
      )}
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
